// Text Mode film city, THE KERNEL: the harbour (city/harbour.js footprint:
// quay y 1 for z 90..122, the sea from z 122, ships bobbing at their
// moorings, the Boot Lighthouse offshore at (-182, 0, 168)).
//
// The take's legend: "a sea of ≈ cells; nvme0 a hull of block glyphs carrying
// LBA containers, eth0 a tug, the boot lighthouse a blinking cursor".
//   · the sea: rows of ≈ and ~ drifting (claims the paper sea);
//   · nvme0: the plan's ship group is claimed and redrawn as a ▓ hull with
//     its device line, a stepped bow, portholes, a TUI bridge window and
//     LBA containers, following the plan group's bobbing transform;
//   · the lighthouse tower: BOOT in W/b block bands, its lamp a blinking
//     block cursor.
import * as THREE from 'three'
import { CellAtlas, R0, hh, Sheet, VGA } from './kit.js'
import { cylWall } from './kernel.clock.js'

export function buildHarbour(K, S, k) {
  const { Y, Z } = K
  const XW = 212

  // ---------------------------------------------------------------- the sea: rows of ≈ drifting
  let seaT = null
  {
    K.claim('sea')
    const at = new CellAtlas(64, 16)
    const s = at.alloc(64, 16, 0)
    s.fill((c, r) => {
      const ph = (c + Math.floor(hh(r + 0.5) * 64)) % 64
      if (r % 4 === 0) return ph % 11 < 6 ? '≈' : ' '
      if (r % 4 === 2) return ph % 13 < 3 ? '~' : ' '
      return hh(c * 3.1 + r * 7.7) < 0.05 ? '·' : ' '
    }, 'B', 'k')
    for (let r = 0; r < 16; r += 4)
      for (let c = 0; c < 64; c++) {
        const ph = (c + Math.floor(hh(r + 0.5) * 64)) % 64
        if (ph % 11 >= 1 && ph % 11 <= 4) s.tint(c, r, ph % 11 === 2 ? 'C' : 'B', 'k')
      }
    seaT = at.texture(THREE, R0, { repeat: true })
    const x0 = -XW - 20
    const x1 = XW + 20
    const z0 = Z.water
    const z1 = Z.seaEnd
    const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0)
    g.rotateX(-Math.PI / 2)
    seaT.repeat.set((x1 - x0) / (64 * 0.6), (z1 - z0) / (16 * 1.2))
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: seaT }))
    m.material.toneMapped = false
    m.position.set((x0 + x1) / 2, Y.sea, (z0 + z1) / 2)
    m.name = 'tm:sea'
    K.root.add(m)
  }
  K.onUpdate((state) => {
    const t = state.t
    seaT.offset.set((t * 0.006) % 1, (t * 0.004) % 1)
  })

  // ---------------------------------------------------------------- nvme0: a hull of block glyphs
  {
    const ship = K.plan.find('ship:nvme0')
    if (ship) {
      K.claim('ship:nvme0')
      const NS = new Sheet('nvme0', 128, 64, { cutCols: 8, cutRows: 4 })
      const G = NS.G
      const L = 20
      const b = 4.5
      const yb = -1.2
      const yd = 2.0
      // the hull: ▓ plating, a white ▀ rail, the device line, portholes
      const side = NS.scr(32, yd - yb, 0.4, 0.8, (s) => {
        s.fill('▓', 'K', 'k')
        s.fill('▀', 'W', 'K', 0, 0, s.cols, 1)
        s.fill('▄', 'b', 'k', 0, s.rows - 1, s.cols, 1)
        s.put(4, 1, ' nvme0n1 ═══ NVMe SSD 100G ═══ PCIe 0000:01:00.0 ', 'W', 'k')
        for (let c = 3; c < s.cols - 3; c += 4) s.cell(c, 2, 'o', 'C', 'K')
      })
      const sideB = NS.scr(32, yd - yb, 0.4, 0.8, (s) => {
        s.fill('▓', 'K', 'k')
        s.fill('▀', 'W', 'K', 0, 0, s.cols, 1)
        s.fill('▄', 'b', 'k', 0, s.rows - 1, s.cols, 1)
        s.put(18, 1, ' nvme0 ', 'W', 'k')
        for (let c = 3; c < s.cols - 3; c += 4) s.cell(c, 2, 'o', 'C', 'K')
      })
      const end = NS.scr(2 * b, yd - yb, 0.4, 0.8, (s) => {
        s.fill('▓', 'K', 'k')
        s.fill('▀', 'W', 'K', 0, 0, s.cols, 1)
      })
      const deck = NS.scr(32, 2 * b, 0.6, 1.2, (s) => {
        s.fill('░', 'y', 'k')
        s.frame(0, 0, s.cols, s.rows, 'single', 'Y', 'k')
      })
      G.box(-L, yb, -b, 12, yd, b, { front: side, back: sideB, left: end, right: null, top: deck, bottom: null })
      // the stepped bow
      for (let i = 0; i < 3; i++) {
        const x0 = 12 + i * 2.6
        const w = b - 1.1 * (i + 1)
        G.box(x0, yb + 0.5 * i, -w, x0 + 2.6, yd, w, { all: end, top: NS.S('y'), bottom: null })
      }
      // the bridge: a TUI window at the stern
      const bridge = NS.scr(7.2, 3.4, 0.3, 0.6, (s) => {
        s.fill(' ', 'k', 'w')
        s.frame(0, 0, s.cols, s.rows, 'single', 'k', 'w', 'nvme0', 'W', 'b')
        for (let c = 2; c < s.cols - 3; c += 4) s.put(c, 2, '▓▓', 'b', 'w')
        s.put(2, s.rows - 2, 'queues 8/0/0', 'k', 'w')
      })
      const bx = -L + 40 * 0.16
      G.box(bx - 3.6, yd, -3.6, bx + 3.6, yd + 3.4, 3.6, { front: bridge, back: bridge, all: NS.S('w'), top: NS.S('W') })
      const bridge2 = NS.scr(5.6, 2.2, 0.3, 0.6, (s) => {
        s.fill(' ', 'k', 'W')
        s.frame(0, 0, s.cols, s.rows, 'single', 'k', 'W')
        s.put(2, 1, '█ ▓ █ ▓', 'b', 'W')
      })
      G.box(bx - 2.8, yd + 3.4, -3.15, bx + 2.8, yd + 5.6, 3.15, { front: bridge2, back: bridge2, all: NS.S('W'), top: NS.S('K') })
      // the funnel: a ▓ stack with a yellow band
      const fun = NS.scr(2, 3.4, 0.25, 0.5, (s) => {
        s.fill('▓', 'K', 'k')
        s.fill('▀', 'Y', 'y', 0, 1, s.cols, 1)
      })
      const fx = -L + 40 * 0.27
      G.box(fx - 1, yd + 3.4, -1, fx + 1, yd + 6.9, 1, { all: fun, top: NS.S('k') })
      // the LBA containers
      const CC = ['c', 'b', 'g', 'w', 'y', 'c', 'b', 'g', 'w', 'c', 'y', 'b']
      let n = 0
      for (let i = 0; i < 6; i++)
        for (let j = 0; j < 2; j++) {
          const cx = -L + 40 * 0.34 + i * 3.2
          const cz = (j - 0.5) * b * 0.84
          const stack = hh(i * 7 + j) > 0.5 ? 2 : 1
          for (let lv = 0; lv < stack; lv++) {
            const col = CC[n % CC.length]
            const lba = (0x40000 * (n + 1)).toString(16)
            n++
            const face = NS.scr(3.0, 2.3, 0.2, 0.4, (s) => {
              s.fill('║', 'k', col)
              s.fill(' ', 'W', col, 1, 1, s.cols - 2, s.rows - 2)
              s.center(Math.floor(s.rows / 2), `LBA ${lba}`, col === 'w' || col === 'y' ? 'k' : 'W', col)
            })
            const endF = NS.scr(3.4, 2.3, 0.3, 0.6, (s) => {
              s.fill('║', 'k', col)
              s.fill('═', 'k', col, 0, 0, s.cols, 1)
            })
            const y0 = yd + lv * 2.3
            G.box(cx - 1.5, y0, cz - 1.71, cx + 1.5, y0 + 2.3, cz + 1.71, { front: face, back: face, left: endF, right: endF, top: NS.S(col), bottom: null })
          }
        }
      const grp = new THREE.Group()
      grp.name = 'tm:nvme0'
      grp.matrixAutoUpdate = false
      K.root.add(grp)
      NS.build(grp)
      for (const m of Object.values(NS.meshes)) m.frustumCulled = false
      K.onSync(() => {
        grp.matrix.copy(ship.matrix)
        grp.matrixWorldNeedsUpdate = true
        grp.visible = ship.visible
      })
    }
  }

  // ---------------------------------------------------------------- the quay edge: the kernel's single-line border, bollards
  {
    const at = new CellAtlas(16, 2)
    const sc = at.alloc(16, 2, 0)
    sc.fill('─', 'Y', 'y', 0, 0, 16, 1)
    sc.fill('▀', 'k', 'y', 0, 1, 16, 1)
    const tex = at.texture(THREE, R0, { repeat: true })
    const len = 2 * XW
    tex.repeat.set(len / (16 * 0.6), 1)
    const g = new THREE.PlaneGeometry(len, 2.4)
    g.rotateX(-Math.PI / 2)
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tex, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }))
    m.material.toneMapped = false
    m.position.set(0, Y.quay + 0.03, Z.water - 1.2)
    m.name = 'tm:quay-edge'
    K.root.add(m)
    for (let x = -205; x <= 205; x += 14) {
      if (Math.abs(x + 150) < 22 || Math.abs(x - 152) < 7) continue // the docks' crane legs, the NIC pier
      S.G.reset().box(x - 0.3, Y.quay, Z.water - 1.0, x + 0.3, Y.quay + 0.7, Z.water - 0.4, { all: S.S('K'), top: S.S('w') })
    }
  }

  // ---------------------------------------------------------------- the IRQ bells, their belfries and ripples
  // city/harbour.js draws the swinging bells as ONE InstancedMesh
  // ('harbour:bells', one instance per belfry, its matrix the swing) and the
  // ripples as another ('harbour:ripples', two rings per bell, scaled out
  // and faded by bell.set), so neither is mirrored. Here: each east-harbour
  // belfry's cast-iron frame in cells (the kernel skin skips iron), a block
  // bell per instance following its matrix (nvme0's swings in the yard's
  // tower), and the ripples as yellow rings of ≈ (an interrupt isn't an
  // error: not the red accent) read off the instances.
  {
    // west of this the harbour is yard.harbour.js's (its REBUILT boxes reach
    // x -122: the Storage Docks, the nvme0 IRQ tower, the lighthouse)
    const WEST = -110
    const bells = K.plan.find('harbour:bells')
    const rip = K.plan.find('harbour:ripples')
    const m4 = new THREE.Matrix4()
    const p3 = new THREE.Vector3()
    if (bells?.isInstancedMesh) {
      const post = S.scr(0.3, 9.2, 0.15, 0.6, (s) => {
        s.fill('║', 'w', 'K')
      })
      const girt = S.scr(2.8, 0.2, 0.2, 0.2, (s) => s.fill('═', 'W', 'K'))
      for (let i = 0; i < bells.count; i++) {
        bells.getMatrixAt(i, m4)
        p3.setFromMatrixPosition(m4)
        const x = p3.x
        const z = p3.z
        const Q = p3.y - 8.9
        const west = x < WEST
        // four posts, the girts at the platform and under the cap (the west
        // harbour's nvme0 tower is yard.harbour.js's: only its bell is ours)
        if (!west) for (const sx of [-1.3, 1.3])
          for (const sz of [-1.3, 1.3]) S.G.reset().box(x + sx - 0.15, Q + 0.6, z + sz - 0.15, x + sx + 0.15, Q + 9.8, z + sz + 0.15, { all: post, top: S.S('K'), bottom: null })
        if (!west)
          for (const y of [Q + 4.0, Q + 9.65])
            for (const s of [-1.3, 1.3]) {
            S.G.reset().box(x - 1.4, y - 0.1, z + s - 0.08, x + 1.4, y + 0.1, z + s + 0.08, { all: girt, top: S.S('K') })
            S.G.reset().box(x + s - 0.08, y - 0.1, z - 1.4, x + s + 0.08, y + 0.1, z + 1.4, { all: girt, top: S.S('K') })
          }
        // the bearing beams the headstock hangs from
        if (!west) for (const s of [-1.3, 1.3]) S.G.reset().box(x - 1.3, Q + 8.77, z + s - 0.13, x + 1.3, Q + 9.03, z + s + 0.13, { all: S.S('K'), top: S.S('w') })
        // the bell: a stepped block of ▓ in yellow on brown, its lip a ▀ rule,
        // swung about its pivot (the instance matrix) every frame
        const BS = K.sheet(`kernel:bell:${i}`, 24, 16, { cutCols: 4, cutRows: 4 })
        const face = BS.scr(1.6, 1.5, 0.2, 0.3, (s) => {
          s.fill('▓', 'Y', 'y')
          s.fill('▀', 'W', 'y', 0, s.rows - 1, s.cols, 1)
          s.center(Math.floor(s.rows / 2), 'IRQ', 'k', 'Y')
        })
        const G = BS.G.reset()
        G.box(-0.85, -1.55, -0.85, 0.85, -1.2, 0.85, { all: BS.S('Y'), top: BS.S('y'), bottom: BS.S('y') })
        G.box(-0.65, -1.2, -0.65, 0.65, -0.1, 0.65, { all: face, top: BS.S('y'), bottom: null })
        // the headstock and its axle
        G.box(-0.25, -0.1, -1.1, 0.25, 0.3, 1.1, { all: BS.S('K'), top: BS.S('w') })
        K.onSync(() => {
          const mesh = BS.meshes.G
          if (!mesh) return
          bells.getMatrixAt(i, mesh.matrix)
          // K.root is the scene origin: set the world matrix now (sync runs
          // after this render's matrix update)
          mesh.matrixWorld.copy(mesh.matrix)
          mesh.visible = bells.visible
        })
      }
      // the plan's belfry frames go from the skin (posts, girts, beams, the bell
      // space); the plinth, platform and slate cap stay skin
      for (let i = 0; i < bells.count; i++) {
        bells.getMatrixAt(i, m4)
        p3.setFromMatrixPosition(m4)
        if (p3.x < WEST) continue
        const bx = p3.x
        const bz = p3.z
        const by = p3.y
        k.dropIf((c) => Math.abs(c.x - bx) < 1.6 && Math.abs(c.z - bz) < 1.6 && c.y > by - 8.3 && c.y < by + 0.85 && Math.abs(c.y - (by - 4.8)) > 0.12)
      }
    }
    if (rip?.isInstancedMesh) {
      // two rings per bell, scaled 1 + 20u and faded (1 - u)^2 by bell.set;
      // here a ring of ≈ cells (cut-out) over a flat 2 x 2 plane, fading in
      // three steps, like a console
      const at = new CellAtlas(32, 16, { transparent: true })
      const sc = at.alloc(32, 16, 0)
      for (let r = 0; r < 16; r++)
        for (let q = 0; q < 32; q++) {
          const d = Math.hypot((q + 0.5) / 16 - 1, (r + 0.5) / 8 - 1)
          if (d > 0.88 && d < 1) sc.cell(q, r, '≈', 'Y', null)
        }
      const tex = at.texture(THREE, R0, { mips: false })
      const geo = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2)
      const s3 = new THREE.Vector3()
      const q4 = new THREE.Quaternion()
      for (let i = 0; i < rip.count; i++) {
        const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, alphaTest: 0.05, side: THREE.DoubleSide })
        mat.toneMapped = false
        const t = new THREE.Mesh(geo, mat)
        t.name = 'tm:irq-ripple'
        t.matrixAutoUpdate = false
        t.frustumCulled = false
        t.renderOrder = 3
        t.visible = false
        K.root.add(t)
        K.onSync(() => {
          rip.getMatrixAt(i, t.matrix)
          t.matrix.decompose(p3, q4, s3)
          const u = (s3.x - 1) / 20
          t.visible = rip.visible && s3.x > 0 && u > 0 && u < 1
          if (!t.visible) return
          // K.root is the scene origin: the world matrix now (sync runs after
          // this render's matrix update)
          t.matrixWorld.copy(t.matrix)
          mat.opacity = u < 0.33 ? 1 : u < 0.66 ? 0.6 : 0.3
        })
      }
    }
  }

  // ---------------------------------------------------------------- the boot lighthouse: banded tower, cursor lamp
  {
    const LX = -182
    const LZ = 168
    const tw = S.scr(2 * Math.PI * 2.4, 16, 0.3, 0.6, (s) => {
      for (let r = 0; r < s.rows; r++) s.fill(Math.floor(r / 5) % 2 ? '▓' : '█', Math.floor(r / 5) % 2 ? 'b' : 'W', 'k', 0, r, s.cols, 1)
      s.center(10, ' BOOT ', 'k', 'W')
      s.center(10, ' BOOT ', 'k', 'W', 0, Math.floor(s.cols / 2))
      s.center(10, ' BOOT ', 'k', 'W', Math.floor(s.cols / 2), Math.floor(s.cols / 2))
    })
    cylWall(S.G.reset(), LX, LZ, 2.45, 5.5, 21.5, 24, tw)
    // the gallery and the cursor lamp
    S.G.box(LX - 2.6, 21.5, LZ - 2.6, LX + 2.6, 21.8, LZ + 2.6, { all: S.S('W') })
    S.GB.reset().box(LX - 1.3, 21.8, LZ - 1.3, LX + 1.3, 24.0, LZ + 1.3, { all: S.S('Y') })
    // the paper tower, bands and lamp go (the rock and the roof cone stay skin)
    k.dropIf((c) => Math.hypot(c.x - LX, c.z - LZ) < 3.0 && c.y > 5.6 && c.y < 23.95)
  }
  return {}
}
