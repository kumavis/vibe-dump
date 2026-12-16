// Text Mode film city: THE WEST HARBOUR (quay y = 1), under the Inode Yard:
// the Storage Docks and their quay cranes, the nvme0 freighter, the Swap
// Barge, the nvme0 IRQ bell tower, eth0 and the Boot Lighthouse. DESIGN §2;
// the take's legend: "a sea of ≈ cells; nvme0 a hull of block glyphs carrying
// LBA containers, eth0 a tug, the boot lighthouse a blinking cursor".
//
//   · nvme0: a ▓ hull with its name and size printed along the side, LBA
//     containers stacked where the plan stacks its cargo, a bridge window;
//     eth0 a tug with its link speed and a string of packets; the Swap Barge
//     a row of page crates. All three ride the plan ships' own bobbing.
//   · the Storage Docks: three partition warehouses (TUI blocks with a loading
//     shutter), two quay cranes of ╱╲ lattice with a blk-mq beam, the sign.
//   · the nvme0 bell tower is an IRQ tower (the plan's bell swings in it);
//     the bells' ripples are cyan ≈ rings, not the error red.
//   · the Boot Lighthouse: a rock of ▓▒█, a tower in white and blue bands,
//     a gallery round the blinking-cursor lamp (kernel.js) and a stepped cap.
//
// The kernel district skins the quay; this file removes the plan geometry it
// rebuilds from that skin (pruneSkin) — kernel.js can pass the same boxes to
// its K.skin drop instead.
import * as THREE from 'three'
import { Sheet, Geo, VGA, CellAtlas, R0 } from './kit.js'
import { hash } from '../rig.js'

const Q = 1 // Y.quay

// boxes (world) of plan geometry this file rebuilds
const REBUILT = [
  // Storage Docks: three warehouses (12 x 10 x 7 at x -180/-164/-148, z 100)
  [-186.4, -141.6, 94.6, 105.6, 0.9, 12],
  // the quay cranes at x -160 / -136, z 117 (legs, beam, boom out to z 140)
  [-165.2, -154.8, 113.4, 140.5, 0.9, 16],
  [-141.2, -130.8, 113.4, 140.5, 0.9, 16],
  // STORAGE DOCKS sign at (-150, 93)
  [-153.8, -146.2, 92.4, 93.6, 0.9, 5],
  // the nvme0 bell tower at (-124, 112) (the bell itself is the plan's, mirrored)
  [-125.8, -122.2, 110.2, 113.8, 1.05, 14],
  // the Boot Lighthouse at (-182, 168)
  [-192, -172, 158, 178, -12, 30],
  // the quay edge: its stone coping and the wall down into the sea (city/ground.js, full width)
  [-213, 213, 120.7, 122.05, -14.5, 1.26],
]
const inBox = (c, b) => c.x > b[0] && c.x < b[1] && c.z > b[2] && c.z < b[3] && c.y > b[4] && c.y < b[5]

// remove triangles from a district's skin meshes (they were built before this file ran)
function pruneSkin(K, region, drop) {
  const meshes = K.root.children.filter((m) => m.isMesh && m.name === `tm:skin:${region}`)
  for (const m of meshes) {
    const bs = m.geometry.boundingSphere
    if (bs && !REBUILT.some((b) => bs.center.x + bs.radius > b[0] && bs.center.x - bs.radius < b[1] && bs.center.z + bs.radius > b[2] && bs.center.z - bs.radius < b[3])) continue
    const g = K.filterTris(m.geometry, (c) => !drop(c))
    if (!g) {
      m.parent.remove(m)
      continue
    }
    if (g.attributes.position.count !== m.geometry.attributes.position.count) {
      m.geometry.dispose()
      m.geometry = g
    }
  }
}

export function buildHarbourTM(K) {
  const { paper } = K
  const S = new Sheet('harbour', 192, 128, { cutCols: 32, cutRows: 16 })
  const G = S.G
  const lattice = (wm, hm, c = 'Y') =>
    S.scr(wm, hm, 0.3, 0.6, (s) => {
      s.fill((q, r) => ((q + r) % 2 ? '╲' : '╱'), c, 'k')
    })
  const pairs = [] // [plan group, twin group]

  // ---------------------------------------------------------------- Storage Docks: partition warehouses
  {
    const P = [
      ['nvme0n1p1', 'vfat  /boot/efi', 'w'],
      ['nvme0n1p2', 'ext4  /', 'C'],
      ['nvme0n1p3', 'swap', 'w'],
    ]
    for (let i = 0; i < 3; i++) {
      const x = -180 + i * 16
      const z = 100
      const [dev, fs, fc] = P[i]
      const front = S.scr(12, 7, 0.25, 0.5, (s) => {
        s.fill(' ', 'w', 'k')
        s.frame(0, 0, s.cols, s.rows, 'double', fc, 'k', `${dev} ─ ${fs}`, 'k', fc)
        // the loading shutter (5 x 4.4 at the centre)
        const c0 = Math.round((6 - 2.5) / 0.25)
        const c1 = Math.round((6 + 2.5) / 0.25)
        for (let r = 5; r < s.rows - 1; r++) s.put(c0, r, '▄'.repeat(c1 - c0), 'K', 'w')
        s.frame(c0 - 1, 4, c1 - c0 + 2, s.rows - 4, 'single', 'Y', 'k')
        s.center(4, ` ${['LBA 0', 'LBA 1050624', 'LBA 196083712'][i]} `, 'k', 'Y')
        for (const cc of [2, s.cols - 8]) for (let r = 3; r < 6; r++) s.put(cc, r, hash(i * 7 + r + cc) > 0.35 ? '████' : '▓▓▓▓', hash(i * 7 + r + cc) > 0.35 ? 'Y' : 'b', 'k')
      })
      const side = S.scr(10, 7, 0.25, 0.5, (s) => {
        s.fill('▒', 'K', 'k')
        s.frame(0, 0, s.cols, s.rows, 'single', 'w', 'k')
        s.center(3, ` ${dev} `, 'k', 'w')
      })
      G.box(x - 6, Q, z - 5, x + 6, Q + 7, z + 5, { front, all: side, top: S.S('k'), bottom: null })
      const riser = S.scr(12.6, 0.6, 0.3, 0.6, (s) => s.fill('▄', 'b', 'B'))
      ;[10.6, 7.6, 4.6, 1.6].forEach((d, k) => G.box(x - 6.3, Q + 7 + k * 0.6, z - d / 2, x + 6.3, Q + 7 + (k + 1) * 0.6, z + d / 2, { all: riser, top: S.S('B'), bottom: null }))
    }
    // the quay cranes: lattice legs, a blk-mq beam, the boom out over the ship, trolley + spreader
    for (const [k, cx] of [-160, -136].entries()) {
      const z = 117
      const leg = lattice(0.6, 14)
      for (const sx of [-4, 4]) for (const sz of [-3, 3]) G.box(cx + sx - 0.3, Q, z + sz - 0.3, cx + sx + 0.3, Q + 14, z + sz + 0.3, { all: leg, top: null, bottom: null })
      const beam = S.scr(9, 1.0, 0.3, 1.0, (s) => {
        s.fill('▄', 'y', 'Y')
        s.center(0, ` QC-${k + 1} ═ blk-mq `, 'k', 'Y')
      })
      G.box(cx - 4.5, Q + 14, z - 3.5, cx + 4.5, Q + 15, z + 3.5, { all: beam, top: S.S('Y'), bottom: S.S('y') })
      const boom = S.scr(26, 0.8, 0.4, 0.8, (s) => {
        s.fill('▄', 'y', 'Y')
        s.center(0, ' ══ queue ══► nvme0 ══ ', 'k', 'Y')
      })
      G.box(cx - 1, Q + 14.2, z + 10 - 13, cx + 1, Q + 15, z + 10 + 13, { left: boom, right: boom, all: S.S('y'), top: S.S('Y') })
      G.box(cx - 1.2, Q + 12.3, z + 12 - 1.2, cx + 1.2, Q + 13.7, z + 12 + 1.2, { all: S.S('b'), top: S.S('B') })
      G.box(cx - 0.04, Q + 6.5, z + 12 - 0.04, cx + 0.04, Q + 12.3, z + 12 + 0.04, { all: S.S('K') })
      const sp = S.scr(3.0, 1.0, 0.2, 0.5, (s) => {
        s.fill('║', 'k', 'c')
        s.center(0, ` bio ${812 + k * 7} `, 'k', 'c')
      })
      G.box(cx - 1.5, Q + 5.5, z + 12 - 1.2, cx + 1.5, Q + 6.5, z + 12 + 1.2, { front: sp, back: sp, all: S.S('c'), top: S.S('C') })
    }
    const sign = S.scr(7, 1.0, 0.4, 1.0, (s) => {
      s.fill(' ', 'k', 'c')
      s.center(0, 'STORAGE DOCKS', 'k', 'c')
    })
    G.box(-150 - 0.12, Q, 93 - 0.32, -150 + 0.12, Q + 1.9, 93 - 0.08, { all: S.S('K') })
    G.box(-153.5, Q + 1.9, 93 - 0.06, -146.5, Q + 2.9, 93 + 0.06, { front: sign, back: sign, all: S.S('c') })
  }

  // ---------------------------------------------------------------- the nvme0 IRQ tower (the plan's bell swings at y Q + 8.9)
  {
    const bx = -124
    const bz = 112
    for (const sx of [-1.3, 1.3]) for (const sz of [-1.3, 1.3]) G.box(bx + sx - 0.175, Q, bz + sz - 0.175, bx + sx + 0.175, Q + 9, bz + sz + 0.175, { all: S.S('K'), top: null, bottom: null })
    const band = S.scr(3.0, 0.9, 0.2, 0.45, (s) => {
      s.fill(' ', 'k', 'Y')
      s.center(0, 'IRQ 14', 'k', 'Y')
      s.center(1, 'nvme0q1', 'y', 'Y')
    })
    G.box(bx - 1.5, Q + 3.5, bz - 1.5, bx + 1.5, Q + 4.4, bz + 1.5, { all: band, top: S.S('y'), bottom: S.S('y') })
    G.box(bx - 1.7, Q + 9, bz - 1.7, bx + 1.7, Q + 9.3, bz + 1.7, { all: S.S('w'), top: S.S('W') })
    ;[3.4, 2.4, 1.4, 0.5].forEach((w, i) => G.box(bx - w / 2, Q + 9.3 + i * 0.55, bz - w / 2, bx + w / 2, Q + 9.85 + i * 0.55, bz + w / 2, { all: S.scr(w, 0.55, 0.25, 0.55, (s) => s.fill('▄', 'b', 'B')), top: S.S('B') }))
  }

  // ---------------------------------------------------------------- the Boot Lighthouse (the lamp is kernel.js's blinking cursor, y 21.6..24)
  {
    const lx = -182
    const lz = 168
    const rock = S.scr(14, 4, 0.6, 1.2, (s) => s.fill((q, r) => ['▓', '▒', '█'][(q + r * 2) % 3], 'K', 'k'))
    G.box(lx - 7, -1.5, lz - 7, lx + 7, 2.5, lz + 7, { all: rock, top: S.scr(14, 14, 0.6, 1.2, (s) => s.fill((q, r) => ['▓', '▒', '░'][(q * 3 + r) % 3], 'K', 'k')) })
    G.box(lx - 4.5, 2.5, lz - 4.5, lx + 4.5, 5.5, lz + 4.5, { all: rock, top: S.S('K') })
    const tw = S.scr(3.6, 16, 0.2, 0.4, (s) => {
      for (let r = 0; r < s.rows; r++) s.fill(Math.floor(r / 5) % 2 ? '▓' : '█', Math.floor(r / 5) % 2 ? 'b' : 'W', 'k', 0, r, s.cols, 1)
      s.center(30, ' BOOT ', 'k', 'W')
      s.center(31, ' PID 0 ', 'W', 'b')
    })
    G.box(lx - 1.8, 5.5, lz - 1.8, lx + 1.8, 21.5, lz + 1.8, { all: tw, top: S.S('K') })
    G.box(lx - 2.4, 21.3, lz - 2.4, lx + 2.4, 21.6, lz + 2.4, { all: S.S('w'), top: S.S('W'), bottom: S.S('K') })
    for (const sx of [-1.4, 1.4]) for (const sz of [-1.4, 1.4]) G.box(lx + sx - 0.07, 21.6, lz + sz - 0.07, lx + sx + 0.07, 24.0, lz + sz + 0.07, { all: S.S('w') })
    ;[3.4, 2.4, 1.4, 0.5].forEach((w, i) => G.box(lx - w / 2, 24 + i * 0.55, lz - w / 2, lx + w / 2, 24.55 + i * 0.55, lz + w / 2, { all: S.scr(w, 0.55, 0.25, 0.55, (s) => s.fill('▄', 'b', 'B')), top: S.S('B'), bottom: S.S('K') }))
  }

  // ---------------------------------------------------------------- the quay edge: a ═ coping over a dark wall, the whole waterfront
  {
    const top = S.scr(24, 1.2, 0.6, 1.2, (s) => s.fill('═', 'Y', 'y'))
    const band = S.scr(24, 1.25, 0.6, 1.25, (s) => s.fill('▀', 'y', 'k'))
    const XW = 212
    for (let x = -XW; x < XW; x += 24) {
      const x1 = Math.min(XW, x + 24)
      G.box(x, Q, 120.8, x1, Q + 0.25, 122, { top, front: band, back: S.S('y'), left: null, right: null, bottom: null })
      G.quad([x, -14, 122], [x1, -14, 122], [x1, Q, 122], [x, Q, 122], S.S('k'), 1)
    }
  }

  // ---------------------------------------------------------------- ships: twins of the plan's bobbing groups
  const ship = (name, build) => {
    const src = paper.root.getObjectByName(name)
    if (!src) return
    K.claim((o) => o === src)
    const g = new Geo()
    build(g)
    pairs.push({ src, g, name })
  }
  // nvme0 (len 40, beam 9, hull from y -1.2 to 2.0; the cargo where the plan stacks it)
  ship('ship:nvme0', (g) => {
    const L = 20
    const b = 4.5
    const hull = S.scr(36, 3.2, 0.9, 1.6, (s) => {
      s.fill('▓', 'K', 'k')
      s.put(0, 0, '▀'.repeat(s.cols), 'W', 'K')
      s.center(0, ' nvme0n1 ═ 100G ═ PCIe 4 ', 'W', 'k')
      for (let c = 1; c < s.cols - 1; c += 2) s.cell(c, 1, 'o', 'C', 'k')
    })
    const end = S.scr(9, 3.2, 0.5, 0.8, (s) => {
      s.fill('▓', 'K', 'k')
      s.fill('▀', 'W', 'K', 0, 0, s.cols, 1)
    })
    g.box(-L, -1.2, -b, L - 4.5, 2.0, b, { front: hull, back: hull, left: end, right: end, top: S.S('y'), bottom: null })
    // a stepped bow
    const bow = S.scr(1.1, 3.2, 0.55, 0.8, (s) => {
      s.fill('▓', 'K', 'k')
      s.fill('▀', 'w', 'K', 0, 0, s.cols, 1)
    })
    ;[[0, 3.6], [1, 2.6], [2, 1.4], [3, 0.5]].forEach(([i, hb]) => g.box(L - 4.5 + i * 1.1, -1.2 + i * 0.15, -hb, L - 4.5 + (i + 1) * 1.1, 2.0, hb, { all: bow, top: S.S('y'), bottom: null }))
    // the superstructure at the stern: the bridge
    const br = S.scr(7.2, 3.4, 0.3, 0.6, (s) => {
      s.fill(' ', 'k', 'w')
      s.frame(0, 0, s.cols, s.rows, 'single', 'k', 'w', 'nvme0', 'W', 'b')
      for (let c = 2; c < s.cols - 2; c += 5) s.put(c, 2, '███', 'Y', 'y')
    })
    g.box(-L + 6.4 - 3.6, 2.0, -3.6, -L + 6.4 + 3.6, 5.4, 3.6, { all: br, top: S.S('W') })
    g.box(-L + 6.8 - 2.8, 5.4, -3.15, -L + 6.8 + 2.8, 7.6, 3.15, { all: S.scr(5.6, 2.2, 0.3, 0.55, (s) => {
      s.fill(' ', 'k', 'w')
      s.put(1, 1, '▓▓ ▓▓ ▓▓ ▓▓ ▓▓', 'b', 'w')
    }), top: S.S('K') })
    g.box(-L + 10.8 - 0.9, 5.4, -0.9, -L + 10.8 + 0.9, 8.8, 0.9, { all: S.scr(1.8, 3.4, 0.3, 0.6, (s) => {
      s.fill('█', 'Y', 'y')
      s.fill('▀', 'K', 'Y', 0, 0, s.cols, 1)
    }), top: S.S('k') })
    // LBA containers (city/harbour.js: 6 bays from x -L + 13.6, step 3.2; two rows; some stacked)
    const CC = ['c', 'g', 'b', 'w', 'y', 'C', 'B', 'G']
    let k = 0
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 2; j++) {
        const lvls = hash(i * 7 + j) > 0.5 ? 2 : 1
        for (let lv = 0; lv < lvls; lv++) {
          const col = CC[(k++ * 3) % CC.length]
          const lba = (k * 262144).toString(16)
          const cf = S.scr(3.0, 2.3, 0.2, 0.46, (s) => {
            s.fill('║', 'k', col)
            s.fill(' ', 'k', col, 1, 1, s.cols - 2, 3)
            s.center(2, `LBA ${lba}`, col === 'b' || col === 'B' ? 'W' : 'k', col)
          })
          const cx = -L + 13.6 + i * 3.2
          const cz = (j - 0.5) * 9 * 0.42
          g.box(cx - 1.5, 2.0 + lv * 2.3, cz - 1.71, cx + 1.5, 2.0 + (lv + 1) * 2.3, cz + 1.71, { all: cf, top: S.S(col) })
        }
      }
  })
  // eth0 (a tug: len 22, beam 6.5) with a string of packets astern
  ship('ship:eth0', (g) => {
    const L = 11
    const b = 3.25
    const hull = S.scr(22, 3.2, 0.4, 0.8, (s) => {
      s.fill('▓', 'b', 'k')
      s.fill('▀', 'W', 'b', 0, 0, s.cols, 1)
      s.put(3, 1, ' eth0 ', 'k', 'C')
      s.put(11, 1, 'NIC  1000Mb/s  up', 'C', 'b')
    })
    g.box(-L, -1.2, -b, L, 2.0, b, { all: hull, top: S.S('w'), bottom: null })
    const cab = S.scr(9.9, 2.6, 0.3, 0.65, (s) => {
      s.fill(' ', 'k', 'C')
      s.put(1, 1, '▓▓ ▓▓ ▓▓ ▓▓ ▓▓ ▓▓', 'b', 'C')
    })
    g.box(-1, 2.0, -2.7, 8.9, 4.6, 2.7, { all: cab, top: S.S('W') })
    for (let i = 0; i < 6; i++) {
      const pk = S.scr(1.2, 0.8, 0.15, 0.4, (s) => {
        s.fill(' ', 'k', 'C')
        s.center(1, `pkt${i}`, 'k', 'C')
      })
      const px = -L - 2 - i * 2.2
      g.box(px - 0.6, 0.6, -0.5 + Math.sin(i) * 0.6, px + 0.6, 1.4, 0.5 + Math.sin(i) * 0.6, { all: pk, top: S.S('C') })
    }
  })
  // the Swap Barge: pages crated out of memory
  ship('swapbarge', (g) => {
    const hull = S.scr(22, 1.8, 0.4, 0.6, (s) => {
      s.fill('▓', 'K', 'k')
      s.center(1, ' SWAP  nvme0n1p3 ', 'W', 'k')
    })
    g.box(-11, -0.8, -3.5, 11, 1.0, 3.5, { all: hull, top: S.S('K'), bottom: null })
    for (let i = 0; i < 6; i++) {
      const pg = S.scr(3.0, 1.6, 0.2, 0.4, (s) => {
        s.fill('▒', i % 2 ? 'b' : 'K', 'k')
        s.frame(0, 0, s.cols, s.rows, 'single', i % 2 ? 'B' : 'w', 'k')
        s.center(1, `pg ${(0x7f3a0 + i * 0x13).toString(16)}`, 'W', 'k')
      })
      const x = -8.5 + i * 3.4
      g.box(x - 1.5, 1.0, -2.7, x + 1.5, 2.6, 2.7, { all: pg, top: S.S('K') })
    }
  })

  // ---------------------------------------------------------------- bell ripples: cyan rings of ≈ (the plan's are pink)
  const ripples = []
  {
    const at = new CellAtlas(32, 16, { transparent: true })
    const s = at.alloc(32, 16, 0)
    for (let r = 0; r < 16; r++)
      for (let q = 0; q < 32; q++) {
        const d = Math.hypot((q + 0.5) / 16 - 1, (r + 0.5) / 8 - 1)
        if (d > 0.86 && d < 1) s.cell(q, r, '≈', 'C', null)
      }
    const tex = at.texture(THREE, R0, { mips: false })
    paper.root.traverse((o) => {
      if (o.isMesh && o.geometry?.parameters?.innerRadius === 0.92) {
        K.claim((x) => x === o)
        const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, alphaTest: 0.05 }))
        m.material.toneMapped = false
        m.name = 'tm:ripple'
        m.matrixAutoUpdate = false
        K.root.add(m)
        ripples.push([o, m])
      }
    })
  }

  // ---------------------------------------------------------------- the skin: drop what this file rebuilt
  pruneSkin(K, 'kernel', (c) => REBUILT.some((b) => inBox(c, b)))

  S.build(K.root)
  const twins = pairs.map(({ src, g, name }) => {
    const m = new THREE.Mesh(g.build(), S.mats.opaque)
    m.name = `tm:${name}`
    m.matrixAutoUpdate = false
    K.root.add(m)
    return [src, m]
  })
  return {
    sync() {
      for (const [src, m] of twins) {
        m.visible = src.visible
        m.matrix.copy(src.matrixWorld)
        m.matrixWorldNeedsUpdate = true
      }
      for (const [o, m] of ripples) {
        m.visible = o.visible
        if (!o.visible) continue
        // the ring's mean radius is 0.96; the plane spans -1..1
        m.matrix.copy(o.matrixWorld).multiply(new THREE.Matrix4().makeScale(0.98, 0.98, 1))
        m.matrixWorldNeedsUpdate = true
        m.material.opacity = o.material.opacity
      }
    },
  }
}
void VGA
