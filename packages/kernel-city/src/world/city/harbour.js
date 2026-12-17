// The Device Quay (hardware, CLOCKWORK.md §9-10): a gaslit steam-packet quay
// at the waterline. The Storage Docks (three bonded block stores and two
// cast-iron DMA cranes) with nvme0, an overladen paddle steamer (tarpaulins
// stencilled 31G and 100 %, her Plimsoll bar awash, a red pennant: FULL); the
// Swap Barge; the Interrupt Exchange with its semaphore mast and the bell
// ropes up to the Theatre's stages; the Device Registry's uevent noticeboard;
// Module Quay with its prefab sections and the modprobe barge; the NIC Pier
// with the wlan0 ferry and eth0, a tug towing packet lighters out to sea; the
// IRQ bell towers; and the Boot Lighthouse offshore.
//
// Sky-lit throughout (plain keys, not K). Static work merges into the city's
// Builder; each ship is its own Builder (it bobs) with as few keys as it can
// (harbour.parts.js). Moving parts are single meshes: the paddle wheels (one
// mesh, both sides), the bells (one instanced mesh), the semaphore arms (one
// instanced mesh), the bells' ripples (one instanced mesh, shown while one
// rings). Everything moves as a pure function of t (updateHarbour) or of the
// bell's ring (bell.set).
//
// API kept: anchors storage.docks, interrupt.exchange, nic.pier, bell.K,
// ship.NAME, swap.barge, harbour, harbour.ships, nvme0.ship, boot.lighthouse;
// out.ships, out.bells (city.bell(key).set({ ring })), updateHarbour(out, t).
import * as THREE from 'three'
import { C, clockCtx, mats, M, box, cyl, gable, roof, tubeAlong, catenary, hash, FONTS, fit } from './kit.js'
import { Y, Z } from './layout.js'
import { shipKit, coloured, steamer, tug, launch, swapBarge, ferry, moduleBarge, slip } from './harbour.parts.js'

const Q = Y.quay
const BRICK = '#ffffff'
const STUCCO = '#d6cbb2'

export function buildHarbour(B, root, A, out) {
  out.ships = []
  out.bells = new Map()
  const c = clockCtx(B, out)
  const { add, sign, plate } = c
  const hb = (out.harbour = { paddles: [], arms: null, bells: [], ripples: null })
  // obstacles on the quay the lamps keep clear of: [x, z, r]
  const keep = []

  // ================================================================ STORAGE DOCKS
  // three bonded block stores (the partitions of nvme0n1), gable ends to the quay
  const stores = [
    // the bonds: the mount point is the name, the bond and partition under it
    [-180, '/boot', 'BOND No 1 · nvme0n1p1'],
    [-164, '/', 'BOND No 2 · nvme0n1p2'],
    [-148, 'STORAGE DOCKS', 'block devices · nvme · sata · virtio'],
  ]
  stores.forEach(([x, name, sub], i) => warehouse(c, x, 100, { name, sub, seed: 400 + i, big: i === 2 }))
  // two cast-iron quay cranes (DMA: they move blocks with no clerk in the loop)
  crane(c, out, -164, 116.6, 0.12, { n: 1, load: false })
  crane(c, out, -136, 116.6, -0.18, { n: 2, load: true })
  keep.push([-164, 116.6, 3], [-136, 116.6, 3])
  // barrels and crates on the quay
  for (let k = 0; k < 12; k++) {
    const x = -176 + (k % 4) * 1.0 + (hash(k) - 0.5) * 0.2
    const z = 110 - Math.floor(k / 4) * 1.0
    add('oak', cyl(0.42, 0.42, 1.1, 10), M(x, Q + 0.55, z), '#8a5a30')
    for (const y of [0.25, 0.85]) add('iron', new THREE.TorusGeometry(0.43, 0.025, 4, 14), M(x, Q + y, z, 0, Math.PI / 2), C.iron)
  }
  for (let k = 0; k < 7; k++) {
    const x = -114 + (k % 4) * 1.35
    const lvl = k < 4 ? 0 : 1
    const z = 113.5 + (lvl ? 0.3 : 0)
    add('oak', box(1.25, 1.0, 1.2), M(x + lvl * 0.6, Q + 0.5 + lvl, z), ['#9a7a4a', '#a8885a', '#8a6a3c'][k % 3])
  }
  sign(1.6, 0.5, [{ t: 'PAGES · TO SWAP', f: FONTS.slab }], { bg: C.enamelNavy, fg: C.cream, ppm: 220 }, M(-112, Q + 1.3, 114.12, 0), false)
  keep.push([-112, 113.5, 3])
  // the gangway down to nvme0
  add('oak', box(1.4, 0.1, 4.2), M(-141, Q + 0.12, 123.9, 0, 0.08), '#7a5a3a')
  for (const dx of [-0.68, 0.68]) {
    add('iron', box(0.04, 0.04, 4.2), M(-141 + dx, Q + 1.05, 123.9, 0, 0.08), C.iron)
    for (const dz of [-1.9, 0, 1.9]) add('iron', box(0.035, 0.9, 0.035), M(-141 + dx, Q + 0.6 - dz * 0.08, 123.9 + dz), C.iron)
  }
  A.set('storage.docks', new THREE.Vector3(-150, Q, 112), Math.PI)
  // mooring lines from the bollards (ground.js: every 12 m from x -206, z 121.3)
  const BZ = Z.water - 0.7
  for (const [bx, sx, sy, sz] of [
    [-170, -168, 1.9, 125.6], [-158, -160, 1.9, 125.4], [-134, -134, 1.9, 125.6], [-122, -129.5, 1.6, 127.4], // nvme0
    [-110, -105.5, 1.2, 125.4], [-86, -86.5, 1.2, 125.4], // the swap barge
    [-62, -60.5, 0.9, 125.4], [38, 40, 0.9, 125.8], [98, 96, 0.9, 125], [110, 108, 1.1, 125.4], // the launches, modprobe
  ])
    add('heights', tubeAlong(catenary([bx, Q + 0.85, BZ], [sx, sy, sz], 0.35, 8), 0.045, 8, 4), null, '#8a7a5a')

  // ================================================================ INTERRUPT EXCHANGE
  exchange(c, 0, 104)
  semaphore(c, hb, root, 18, 113.5)
  keep.push([18, 113.5, 3])
  // bell ropes from the exchange up the terraces to the Theatre's stages
  for (let i = 0; i < 4; i++) {
    const x = -21 + i * 14
    const cr = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x * 0.4, Q + 8.5, 100),
      new THREE.Vector3(x * 0.7, Y.lower + 10, 70),
      new THREE.Vector3(x * 0.9, Y.lower + 12, 40),
      new THREE.Vector3(x, Y.upper + 9, 18),
      new THREE.Vector3(x, Y.upper + 7.5, 2),
    ])
    B.put('kernel', new THREE.TubeGeometry(cr, 60, 0.07, 5, false), null, '#b89a6a')
    // a brass rope guide where each leaves the exchange's eaves
    add('brass', new THREE.TorusGeometry(0.22, 0.05, 5, 12), M(x * 0.4, Q + 8.5, 100, 0, Math.PI / 2), C.brass)
  }
  A.set('interrupt.exchange', new THREE.Vector3(0, Q, 111), Math.PI)

  // ================================================================ DEVICE REGISTRY
  registry(c, 52, 104)
  keep.push([39.5, 111, 3])

  // ================================================================ MODULE QUAY
  {
    const mods = ['ext4.ko', 'nvme.ko', 'e1000e.ko', 'snd-hda-intel.ko']
    mods.forEach((m, i) => {
      const x = 86 + i * 4
      const h = 0.8 + (i % 2) * 0.3
      add('iron', box(3.6, h, 8), M(x, Q + h / 2, 108), '#3a3e42')
      for (const dx of [-1.8, 1.8]) add('iron', box(0.14, h + 0.12, 8.1), M(x + dx, Q + h / 2, 108), '#26292c')
      for (let j = 0; j < 9; j++) for (const s of [-1, 1]) add('brass', new THREE.SphereGeometry(0.06, 6, 4), M(x + s * 1.74, Q + h - 0.08, 104.4 + j * 0.9), C.brass)
      plate(3.0, 0.5, (g, w, hh) => {
        g.fillStyle = '#3a3e42'
        g.fillRect(0, 0, w, hh)
        g.fillStyle = '#efe3c2'
        g.textAlign = 'center'
        g.textBaseline = 'middle'
        fit(g, m, w / 2, hh / 2 + 1, w * 0.9, hh * 0.6, FONTS.slab, '700')
      }, M(x, Q + h / 2, 112.02, 0), { ppm: 200, back: false })
    })
    sign(3.6, 0.8, [{ t: 'MODULE QUAY', f: FONTS.didot }, { t: 'sections bolted on while she runs · insmod · modprobe', f: FONTS.gill }], { bg: C.enamelGreen, fg: C.gold, sizes: [44, 18], ppm: 240 }, M(92, Q + 2.5, 102.6, 0), true)
    for (const dx of [-1.7, 1.7]) add('iron', box(0.12, 2.9, 0.12), M(92 + dx, Q + 1.45, 102.6), C.iron)
    handCrane(c, 106, 120.2)
    keep.push([106, 120.2, 3])
  }

  // ================================================================ NIC PIER
  nicPier(c, out)
  A.set('nic.pier', new THREE.Vector3(152, Q, 130), 0)
  keep.push([152, 121, 6])

  // ================================================================ IRQ bell towers
  belfry(c, hb, out, A, 'nvme0', -124, 112, 'IRQ 33')
  belfry(c, hb, out, A, 'nic', 160, 116, 'IRQ 24')
  keep.push([-124, 112, 3], [160, 116, 3])
  {
    // the swinging parts: bell, headstock and wheel, one instanced mesh
    const lathe = new THREE.LatheGeometry([[0.05, 0], [0.9, 0], [0.82, 0.12], [0.62, 0.5], [0.52, 1.1], [0.47, 1.45], [0.05, 1.55]].map(([r, y]) => new THREE.Vector2(r, y)), 20)
    lathe.translate(0, -1.55, 0)
    const geo = coloured([
      [lathe, null, C.brass],
      [box(0.5, 0.36, 2.2), M(0, 0.12, 0), '#2a2420'],
      [cyl(0.06, 0.06, 2.62, 8), M(0, 0, 0, 0, Math.PI / 2), C.iron],
      [new THREE.TorusGeometry(1.15, 0.05, 4, 24), M(0, -0.2, 0.75), '#5a3a22'],
      [box(0.05, 2.3, 0.05), M(0, -0.2, 0.75), '#5a3a22'],
      [box(2.3, 0.05, 0.05), M(0, -0.2, 0.75), '#5a3a22'],
    ])
    const bm = new THREE.InstancedMesh(geo, mats().brass, hb.bells.length)
    bm.name = 'harbour:bells'
    hb.bells.forEach((b, i) => bm.setMatrixAt(i, M(b.x, Q + 8.9, b.z)))
    bm.computeBoundingSphere()
    bm.boundingSphere.radius += 3
    root.add(bm)
    hb.bellMesh = bm
    // the ripples: brass-gold rings running out over the wet quay as it rings
    const rg = new THREE.RingGeometry(0.975, 1.0, 64).rotateX(-Math.PI / 2)
    const rm = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: true })
    const rip = new THREE.InstancedMesh(rg, rm, hb.bells.length * 2)
    rip.name = 'harbour:ripples'
    rip.frustumCulled = false
    rip.visible = false
    rip.renderOrder = 3
    for (let i = 0; i < hb.bells.length * 2; i++) {
      rip.setMatrixAt(i, new THREE.Matrix4().makeScale(0, 0, 0))
      rip.setColorAt(i, new THREE.Color(0, 0, 0))
    }
    root.add(rip)
    hb.ripples = rip
  }

  // ================================================================ the ships (devices), bobbing at their moorings
  const SMALL = { iron: 'heights', rubber: 'heights', stone: 'heights', oak: 'heights', brass: 'heights', copper: 'heights', sash: 'lamp' }
  const fleet = [
    { name: 'nvme0', x: -150, z: Z.water + 7.5, ry: 0, len: 44, remap: { iron: 'heights', rubber: 'heights', stone: 'heights', oak: 'heights', copper: 'brass', lamp: 'sash' }, make: steamer },
    { name: 'eth0', x: 166, z: 168, ry: -1.2, len: 15, remap: SMALL, make: (k) => tug(k) },
    { name: 'usb1', x: 96, z: Z.water + 4.5, ry: 0, len: 11, remap: SMALL, make: (k) => launch(k, { name: 'usb1', len: 11, beam: 4, hullCol: '#1f3a30', kind: 'crate' }) },
    { name: 'snd0', x: 40, z: Z.water + 5, ry: Math.PI, len: 9, remap: SMALL, make: (k) => launch(k, { name: 'snd0', len: 9, beam: 3.4, hullCol: '#1b2a4a', kind: 'horn' }) },
    { name: 'input0', x: -60, z: Z.water + 4.5, ry: 0, len: 8, remap: SMALL, make: (k) => launch(k, { name: 'input0', len: 8, beam: 3, hullCol: '#3a2a1c', kind: 'keys' }) },
    { name: 'wlan0', x: 141.2, z: 141, ry: -Math.PI / 2, len: 17, remap: SMALL, make: (k) => ferry(k) },
  ]
  for (const s of fleet) {
    const g = floating(B, root, out, hb, s, `ship:${s.name}`)
    A.set(`ship.${s.name}`, new THREE.Vector3(s.x, 0, s.z), 0)
    out.ships.push(g)
  }
  // the Swap Barge and the modprobe barge
  out.ships.push(floating(B, root, out, hb, { name: 'swap', x: -96, z: Z.water + 6, ry: 0, len: 22, phase: 2.1, remap: SMALL, make: swapBarge }, 'swapbarge'))
  A.set('swap.barge', new THREE.Vector3(-96, 0, Z.water + 6), 0)
  out.ships.push(floating(B, root, out, hb, { name: 'modprobe', x: 113, z: Z.water + 5.5, ry: 0.06, len: 14, remap: SMALL, make: moduleBarge }, 'ship:modprobe'))

  A.set('harbour', new THREE.Vector3(-110, Q, 118), Math.PI)
  A.set('harbour.ships', new THREE.Vector3(-120, 2.5, Z.water + 16), Math.PI)
  A.set('nvme0.ship', new THREE.Vector3(-150, 2, Z.water + 7.5), 0)

  // ================================================================ the Boot Lighthouse
  lighthouse(c, out, -182, 168)
  A.set('boot.lighthouse', new THREE.Vector3(-182, 6, 168), 0)

  // ================================================================ the quay's gas lamps
  for (let x0 = -200; x0 <= 200; x0 += 22) {
    let x = x0
    for (const [ox, oz, r] of keep) if (Math.abs(x - ox) < r + 1 && Math.abs(Z.water - 2.2 - oz) < r + 4) x = ox + (x >= ox ? r + 1.5 : -r - 1.5)
    if (x > 146 && x < 158) continue // the NIC pier's own lamps
    c.lamp(x, Q, Z.water - 2.2, Math.PI)
  }
}

// a ship (or barge) on its own Builder, placed at its mooring
function floating(B, root, out, hb, s, name) {
  const k = shipKit(B, s.remap)
  const res = s.make(k) || {}
  const g = k.build(root, name)
  g.position.set(s.x, 0, s.z)
  g.rotation.y = s.ry
  g.userData = { name: s.name, len: s.len, phase: s.phase ?? hash(s.len * 1.37 + s.x * 0.01) * 6 }
  const W = new THREE.Matrix4().makeRotationY(s.ry).setPosition(s.x, 0, s.z)
  const w = (p) => new THREE.Vector3(...p).applyMatrix4(W).toArray()
  for (const p of res.puffs || []) out.puffs.push({ ...p, pos: w(p.pos) })
  for (const L of res.lights || []) out.lights.push({ ...L, pos: w(L.pos) })
  for (const [x, z, sw, l] of res.streaks || []) {
    const p = w([x, 0, z])
    out.streaks.push([p[0], p[2], sw, l])
  }
  if (res.paddle) {
    const m = new THREE.Mesh(res.paddle.geo, mats().heights)
    m.name = `${name}:paddles`
    m.position.set(...res.paddle.pos)
    g.add(m)
    hb.paddles.push(m)
  }
  return g
}

// ---------------------------------------------------------------- shared dressing
// a sash window plane on a wall facing ry, with a stone sill and lintel
function sash(c, x, y, z, ry, w, h, lit, arch = false) {
  const col = lit > 0.66 ? C.windowLit : lit > 0.33 ? C.windowDim : C.windowDark
  const n = new THREE.Vector3(Math.sin(ry), 0, Math.cos(ry))
  const at = (d) => [x + n.x * d, y, z + n.z * d]
  c.add('window', new THREE.PlaneGeometry(w, h), M(...at(0.03), ry), col)
  c.add('stone', box(w + 0.3, 0.14, 0.24), M(x + n.x * 0.1, y - h / 2 - 0.07, z + n.z * 0.1, ry), C.stoneTrim)
  if (arch) c.add('stone', new THREE.RingGeometry(w / 2, w / 2 + 0.2, 12, 1, 0, Math.PI), M(...at(0.04), ry).multiply(M(0, h / 2, 0)), C.stoneTrim)
  else c.add('stone', box(w + 0.36, 0.24, 0.16), M(x + n.x * 0.06, y + h / 2 + 0.12, z + n.z * 0.06, ry), C.stoneTrim)
  if (arch) c.add('window', new THREE.CircleGeometry(w / 2, 10, 0, Math.PI), M(...at(0.03), ry).multiply(M(0, h / 2, 0)), col)
}
const litAt = (s) => (hash(s) < 0.55 ? 0.8 : hash(s * 1.7) < 0.5 ? 0.5 : 0.1)

// ---------------------------------------------------------------- a bonded block store, gable to the quay
function warehouse(c, x, z, { w = 12, d = 10, h = 9, rh = 3.6, name, sub, seed, big }) {
  const { add } = c
  const fz = z + d / 2
  add('brick', box(w, h, d), M(x, Q + h / 2, z), BRICK)
  add('stone', box(w + 0.24, 0.7, d + 0.24), M(x, Q + 0.35, z), C.stoneDark)
  for (const f of [1, 2]) add('stone', box(w + 0.14, 0.2, d + 0.14), M(x, Q + f * 3, z), C.stoneTrim)
  add('stone', box(w + 0.36, 0.3, d + 0.36), M(x, Q + h, z), C.stoneTrim)
  // corner piers in a darker brick
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add('brick', box(0.7, h, 0.7), M(x + sx * (w / 2 - 0.25), Q + h / 2, z + sz * (d / 2 - 0.25)), '#c8b0a0')
  // the gable (ridge along z), a stone coping along its slopes, the slate roof
  add('brick', gable(d, rh, w), M(x, Q + h + 0.15, z, Math.PI / 2), BRICK)
  const sl = Math.hypot(w / 2, rh)
  const a = Math.atan2(rh, w / 2)
  for (const s of [-1, 1]) add('stone', box(sl + 0.3, 0.22, 0.5), M(x + (s * w) / 4, Q + h + 0.15 + rh / 2 + 0.1, fz + 0.05, 0, 0, -s * a), C.stoneTrim)
  add('slate', roof(d, rh, w, 0.16, 0.25), M(x, Q + h + 0.15, z, Math.PI / 2), '#9aa0aa')
  // a ridge vent and a chimney
  add('brick', box(0.9, 2.2, 0.9), M(x + w * 0.28, Q + h + rh * 0.55 + 0.9, z - d * 0.25), BRICK)
  add('stone', box(1.05, 0.2, 1.05), M(x + w * 0.28, Q + h + rh * 0.55 + 2.05, z - d * 0.25), C.stoneTrim)
  // the taking-in doors up the gable, a cart door on the quay
  add('oak', box(2.8, 3.0, 0.14), M(x, Q + 1.5, fz + 0.02), '#4a3a2a')
  add('stone', box(3.4, 0.4, 0.3), M(x, Q + 3.15, fz + 0.06), C.stoneTrim)
  for (const f of [1, 2]) {
    const y = Q + f * 3 + 0.2
    add('heights', box(1.6, 2.3, 0.12), M(x, y + 1.15, fz + 0.03), C.greenDoor)
    add('stone', box(2.0, 0.22, 0.26), M(x, y + 2.42, fz + 0.06), C.stoneTrim)
    add('iron', box(1.8, 0.05, 0.05), M(x, y + 1.0, fz + 0.18), C.iron)
    add('stone', box(2.0, 0.14, 0.4), M(x, y - 0.05, fz + 0.12), C.stoneTrim)
  }
  // the cathead hoist under the apex: beam, hood, chain and hook
  add('oak', box(0.32, 0.36, 1.8), M(x, Q + h + 1.95, fz + 0.75), '#3a2a1c')
  add('slate', box(1.1, 0.12, 1.9), M(x, Q + h + 2.35, fz + 0.75, 0, -0.2), '#9aa0aa')
  add('brass', cyl(0.16, 0.16, 0.2, 10), M(x, Q + h + 1.72, fz + 1.5, 0, 0, Math.PI / 2), C.brass)
  add('iron', cyl(0.025, 0.025, 4.6, 4), M(x, Q + h + 1.72 - 2.3, fz + 1.62), C.iron)
  add('iron', new THREE.TorusGeometry(0.16, 0.035, 4, 10, Math.PI * 1.5), M(x, Q + h - 3.0, fz + 1.62), C.iron)
  // windows: either side of the doors, and down the flanks
  for (let f = 0; f < 3; f++)
    for (const sx of [-1, 1]) sash(c, x + sx * 3.6, Q + f * 3 + 1.55, fz, 0, 1.0, 1.6, litAt(seed * 7 + f * 3 + sx), true)
  for (let f = 0; f < 3; f++)
    for (const s of [-1, 1]) for (const dz of [-2.6, 0, 2.6]) sash(c, x + s * (w / 2), Q + f * 3 + 1.55, z + dz, (s * Math.PI) / 2, 0.9, 1.5, litAt(seed * 11 + f * 5 + dz + s), true)
  // the name in the gable
  if (big) c.sign(6.4, 1.2, [{ t: name, f: FONTS.didot }, { t: sub, f: FONTS.gill }], { bg: C.enamelGreen, fg: C.gold, sizes: [44, 18], ppm: 240 }, M(x, Q + h + 0.85, fz + 0.12, 0), false)
  else c.sign(6.4, 1.3, [{ t: name, f: FONTS.didot }, { t: sub, f: FONTS.gill }], { bg: C.enamelNavy, fg: C.cream, sizes: [46, 22], ppm: 220 }, M(x, Q + h + 0.8, fz + 0.12, 0), false)
}

// ---------------------------------------------------------------- a cast-iron quay crane (Fairbairn pattern)
function crane(c, out, x, z, slew, { n, load }) {
  const { add } = c
  const base = M(x, 0, z, slew)
  const P = (lx, ly, lz) => new THREE.Vector3(lx, ly, lz).applyMatrix4(base)
  const at = (lx, ly, lz, ry = 0, rx = 0, rz = 0) => base.clone().multiply(M(lx, ly, lz, ry, rx, rz))
  add('stone', cyl(1.8, 2.0, 1.0, 16), M(x, Q + 0.5, z), C.stoneDark)
  add('iron', cyl(1.55, 1.6, 0.35, 20), M(x, Q + 1.17, z), C.iron)
  add('brass', new THREE.TorusGeometry(1.56, 0.05, 4, 24), M(x, Q + 1.35, z, 0, Math.PI / 2), C.brass)
  // the engine house: iron cab with a lit window, its chimney
  add('iron', box(2.6, 2.4, 3.0), at(0, Q + 2.55, -1.1), C.ironGreen)
  add('iron', box(2.9, 0.16, 3.3), at(0, Q + 3.83, -1.1), C.iron)
  const roofc = new THREE.CylinderGeometry(1.45, 1.45, 3.3, 14, 1, false, -Math.PI / 2, Math.PI)
  roofc.rotateX(Math.PI / 2)
  add('iron', roofc, at(0, Q + 3.85, -1.1, 0, 0, 0).multiply(M(0, 0, 0, 0, 0, 0, 1, 0.3, 1)), C.iron)
  for (const s of [-1, 1]) c.add('window', new THREE.PlaneGeometry(0.9, 0.8), at(s * 1.31, Q + 2.9, -0.8, (s * Math.PI) / 2), C.windowLit)
  add('iron', box(2.65, 1.6, 1.3), at(0, Q + 2.35, -3.1), C.iron) // counterweight
  add('iron', cyl(0.16, 0.2, 1.8, 8), at(0.8, Q + 4.9, -2.0), C.iron)
  const top = P(0.8, Q + 5.9, -2.0)
  out.puffs.push({ pos: top.toArray(), rate: 0.22, n: 7, rise: 8, size: 2.2, col: [0.42, 0.42, 0.46], a: 0.38, seed: 300 + n, wind: [-4, 0, -1] })
  // the winding drum and gearing on the cab's flank (named: a DMA engine)
  add('brass', cyl(0.5, 0.5, 0.5, 14), at(1.55, Q + 2.0, -0.2, 0, 0, Math.PI / 2), C.brass)
  add('iron', cyl(0.7, 0.7, 0.12, 18), at(1.85, Q + 2.0, -0.2, 0, 0, Math.PI / 2), C.iron)
  c.sign(1.5, 0.5, [{ t: `DMA ${n}`, f: FONTS.didot }], { bg: C.enamelNavy, fg: C.cream, ppm: 260 }, at(0, Q + 3.1, -2.62, Math.PI), false)
  // to the sea: a board off each front corner, clear of the jib's foot, turned out
  for (const e of [-1, 1]) {
    c.sign(1.6, 0.6, [{ t: `DMA ${n}`, f: FONTS.didot }], { bg: C.enamelNavy, fg: C.cream, ppm: 240 }, at(e * 1.15, Q + 3.0, 0.78, e * 0.6), false)
    add('iron', box(0.05, 0.05, 0.5), at(e * 0.85, Q + 3.4, 0.55, e * 0.6), C.iron)
  }
  // the curved box jib, tapering, out over the ship
  const p0 = new THREE.Vector3(0, Q + 2.2, 0.4)
  const p1 = new THREE.Vector3(0, Q + 13.5, 1.0)
  const p2 = new THREE.Vector3(0, Q + 15.2, 10.6)
  const bz = (t) => p0.clone().multiplyScalar((1 - t) * (1 - t)).add(p1.clone().multiplyScalar(2 * t * (1 - t))).add(p2.clone().multiplyScalar(t * t))
  const N = 14
  for (let i = 0; i < N; i++) {
    const a = bz(i / N)
    const b = bz((i + 1) / N)
    const m = a.clone().add(b).multiplyScalar(0.5)
    const len = a.distanceTo(b) + 0.06
    const k = i / (N - 1)
    const wd = 0.62 - 0.3 * k
    const ht = 1.05 - 0.6 * k
    const rx = Math.atan2(b.z - a.z, b.y - a.y)
    add('iron', box(wd, len, ht), at(m.x, m.y, m.z, 0, rx), '#33503f')
    // riveted flange strips on the sides
    for (const s of [-1, 1]) add('iron', box(0.04, len, ht * 0.86), at(m.x + s * (wd / 2 + 0.02), m.y, m.z, 0, rx), C.iron)
  }
  // the head sheave, the fall and the hook
  const tip = p2.clone().add(new THREE.Vector3(0, -0.2, 0.25))
  add('brass', cyl(0.35, 0.35, 0.3, 14), at(tip.x, tip.y, tip.z, 0, 0, Math.PI / 2), C.brass)
  const hookY = load ? Q + 7.2 : Q + 9.6
  add('iron', cyl(0.03, 0.03, tip.y - hookY, 4), at(tip.x, (tip.y + hookY) / 2, tip.z + 0.3), C.iron)
  add('iron', box(0.35, 0.5, 0.35), at(tip.x, hookY, tip.z + 0.3), C.iron)
  add('iron', new THREE.TorusGeometry(0.22, 0.05, 4, 10, Math.PI * 1.5), at(tip.x, hookY - 0.45, tip.z + 0.3), C.iron)
  if (load) {
    // a block in the sling that has nowhere to go: she is full
    const cy = hookY - 2.4
    for (const s of [-1, 1]) add('iron', tubeAlong([[tip.x, hookY - 0.6, tip.z + 0.3], [tip.x + s * 0.8, cy + 0.65, tip.z + 0.3]], 0.025, 2, 3), null, C.iron)
    add('oak', box(1.8, 1.3, 1.5), at(tip.x, cy, tip.z + 0.3), '#9a7a4a')
    c.plate(1.6, 0.6, (g, w, h) => {
      g.fillStyle = '#9a7a4a'
      g.fillRect(0, 0, w, h)
      g.fillStyle = 'rgba(30,22,14,0.9)'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      fit(g, '1 BLOCK · 4K', w / 2, h * 0.38, w * 0.9, h * 0.4, FONTS.slab, '700')
      fit(g, 'NO ROOM ABOARD', w / 2, h * 0.76, w * 0.9, h * 0.24, FONTS.slab, '700')
    }, at(tip.x, cy, tip.z + 1.06, 0), { ppm: 220, back: false })
  }
}

// ---------------------------------------------------------------- an IRQ bell tower (cast-iron belfry)
function belfry(c, hb, out, A, key, x, z, irq) {
  const { add } = c
  add('stone', box(3.6, 0.6, 3.6), M(x, Q + 0.3, z), C.stoneDark)
  for (const sx of [-1.3, 1.3])
    for (const sz of [-1.3, 1.3]) {
      add('iron', cyl(0.14, 0.2, 9.0, 8), M(x + sx, Q + 0.6 + 4.5, z + sz), C.ironGreen)
      add('iron', box(0.42, 0.3, 0.42), M(x + sx, Q + 0.75, z + sz), C.iron)
      add('brass', new THREE.SphereGeometry(0.13, 8, 6), M(x + sx, Q + 9.85, z + sz), C.brass)
    }
  // girts, the platform, the bearing beams, the arched brackets
  for (const y of [Q + 4.0, Q + 9.65]) {
    for (const s of [-1.3, 1.3]) {
      add('iron', box(2.8, 0.18, 0.14), M(x, y, z + s), C.ironGreen)
      add('iron', box(0.14, 0.18, 2.8), M(x + s, y, z), C.ironGreen)
    }
  }
  add('oak', box(2.7, 0.12, 2.7), M(x, Q + 4.1, z), '#5a4a38')
  for (const s of [-1.3, 1.3]) add('iron', box(2.6, 0.26, 0.26), M(x, Q + 8.9, z + s), C.iron)
  for (const s of [-1.3, 1.3]) {
    add('iron', new THREE.TorusGeometry(1.3, 0.06, 4, 14, Math.PI), M(x, Q + 8.3, z + s, 0, 0, 0, 1, 1, 1), C.ironGreen)
    add('iron', new THREE.TorusGeometry(1.3, 0.06, 4, 14, Math.PI), M(x + s, Q + 8.3, z, Math.PI / 2), C.ironGreen)
  }
  // the cap: slate pyramid, lead roll, finial and vane
  add('slate', new THREE.ConeGeometry(2.5, 2.4, 4, 1).rotateY(Math.PI / 4), M(x, Q + 9.75 + 1.2, z), '#9aa0aa')
  add('iron', box(3.4, 0.12, 3.4), M(x, Q + 9.8, z), C.iron)
  add('brass', new THREE.SphereGeometry(0.18, 10, 8), M(x, Q + 12.25, z), C.brass)
  add('iron', cyl(0.03, 0.03, 1.4, 4), M(x, Q + 12.9, z), C.iron)
  add('brass', box(0.9, 0.3, 0.03), M(x + 0.3, Q + 13.25, z), C.brass)
  // the bell rope down to the platform, the gas lantern under it
  add('heights', cyl(0.035, 0.035, 4.0, 4), M(x + 0.7, Q + 6.2, z + 0.75), '#b89a6a')
  add('iron', cyl(0.02, 0.02, 0.5, 4), M(x, Q + 3.75, z), C.iron)
  add('glow', cyl(0.16, 0.12, 0.38, 6), M(x, Q + 3.3, z), C.gasSmall)
  add('iron', new THREE.ConeGeometry(0.26, 0.2, 6), M(x, Q + 3.58, z), C.iron)
  out.lampsH.push(new THREE.Vector3(x, Q + 3.3, z))
  // the IRQ plate on the plinth, to the sea
  c.sign(2.6, 0.62, [{ t: irq, f: FONTS.didot }, { t: `${key} · the bell the kernel answers`, f: FONTS.gill }], { bg: C.enamelNavy, fg: C.cream, sizes: [40, 16], ppm: 260 }, M(x, Q + 1.4, z + 1.36, 0), false)
  add('iron', box(0.08, 1.0, 0.08), M(x - 1.2, Q + 1.1, z + 1.36), C.iron)
  add('iron', box(0.08, 1.0, 0.08), M(x + 1.2, Q + 1.1, z + 1.36), C.iron)
  if (key === 'nvme0') out.lights.push({ pos: [x, Q + 6.6, z + 1.6], color: 0xffa850, intensity: 9, distance: 11 })
  const i = hb.bells.length
  hb.bells.push({ key, x, z })
  const b = {
    key,
    pos: new THREE.Vector3(x, Q, z),
    ring: 0,
    set(o) {
      b.ring = typeof o === 'number' ? o : (o?.ring ?? 0)
      const r = Math.max(0, Math.min(1, b.ring))
      const swing = r > 0 && r < 1 ? Math.sin(r * Math.PI * 7) * (1 - r) * 0.55 : 0
      hb.bellMesh.setMatrixAt(i, M(x, Q + 8.9, z, 0, 0, swing))
      hb.bellMesh.instanceMatrix.needsUpdate = true
      const rip = hb.ripples
      let any = false
      for (const [j, lag] of [[0, 0], [1, 0.18]]) {
        const u = (r - lag) / (1 - lag)
        const on = r > 0 && u > 0 && u < 1
        const k = i * 2 + j
        rip.setMatrixAt(k, on ? new THREE.Matrix4().makeScale(1 + u * 20, 1, 1 + u * 20).setPosition(x, Q + 0.07, z) : new THREE.Matrix4().makeScale(0, 0, 0))
        const a = on ? (1 - u) * (1 - u) * 0.14 : 0
        rip.setColorAt(k, new THREE.Color(1.0 * a, 0.66 * a, 0.3 * a))
        hb.ring[k] = on
      }
      for (const v of hb.ring) any ||= v
      rip.visible = any
      rip.instanceMatrix.needsUpdate = true
      rip.instanceColor.needsUpdate = true
    },
  }
  hb.ring ||= []
  out.bells.set(key, b)
  A.set(`bell.${key}`, new THREE.Vector3(x, Q + 8.9, z), 0)
}

// ---------------------------------------------------------------- the Interrupt Exchange
function exchange(c, x, z) {
  const { add } = c
  const w = 26
  const d = 12
  const h = 8
  const fz = z + d / 2
  add('brick', box(w, h, d), M(x, Q + h / 2, z), BRICK)
  add('stone', box(w + 0.3, 0.9, d + 0.3), M(x, Q + 0.45, z), C.stoneDark)
  add('stone', box(w + 0.14, 0.24, d + 0.14), M(x, Q + 4.1, z), C.stoneTrim)
  add('stone', box(w + 0.5, 0.4, d + 0.5), M(x, Q + h, z), C.stoneTrim)
  add('slate', roof(w, 3.2, d, 0.16, 0.3), M(x, Q + h + 0.2, z), '#9aa0aa')
  for (const s of [-1, 1]) add('brick', gable(0.5, 3.2, d), M(x + s * (w / 2 - 0.25), Q + h + 0.2, z), BRICK)
  // the central pavilion: a pediment, the enamel name, the door
  add('brick', box(8, h + 1.6, 0.8), M(x, Q + (h + 1.6) / 2, fz + 0.3), BRICK)
  for (const s of [-1, 1]) add('stone', box(0.7, h + 1.6, 1.0), M(x + s * 3.8, Q + (h + 1.6) / 2, fz + 0.32), C.stoneTrim)
  add('stone', box(8.6, 0.5, 1.2), M(x, Q + h + 1.6, fz + 0.32), C.stoneTrim)
  add('stone', gable(1.2, 2.0, 8.6), M(x, Q + h + 1.85, fz + 0.32, Math.PI / 2), C.stoneTrim)
  add('stone', new THREE.CircleGeometry(0.7, 16), M(x, Q + h + 2.5, fz + 0.94), C.stoneDark)
  add('brass', new THREE.TorusGeometry(0.7, 0.06, 5, 20), M(x, Q + h + 2.5, fz + 0.95), C.brass)
  c.sign(6.4, 1.1, [{ t: 'INTERRUPT EXCHANGE', f: FONTS.didot }, { t: 'devices raise an arm · the kernel answers', f: FONTS.gill }], { bg: C.enamelNavy, fg: C.cream, sizes: [40, 18], ppm: 240 }, M(x, Q + h + 0.75, fz + 0.75, 0), false)
  add('oak', box(2.2, 3.2, 0.14), M(x, Q + 1.6 + 0.4, fz + 0.72), '#4a2a1e')
  add('stone', box(3.0, 0.3, 0.4), M(x, Q + 3.75, fz + 0.8), C.stoneTrim)
  add('window', new THREE.CircleGeometry(1.1, 12, 0, Math.PI), M(x, Q + 3.95, fz + 0.79), C.windowLit)
  for (let i = 0; i < 3; i++) add('stone', box(3.4 - i * 0.3, 0.2, 0.7), M(x, Q + 0.1 + i * 0.2, fz + 1.0 + (2 - i) * 0.3), C.stoneTrim)
  // tall arched windows, two floors, lit: the clerks at the bell boards
  for (const sx of [-10.5, -7.5, -4.8, 4.8, 7.5, 10.5]) {
    sash(c, x + sx, Q + 2.2, fz, 0, 1.2, 2.2, litAt(sx * 3.1), true)
    sash(c, x + sx, Q + 6.0, fz, 0, 1.2, 2.0, litAt(sx * 5.3 + 1), true)
  }
  for (const s of [-1, 1]) for (const dz of [-3, 0, 3]) sash(c, x + s * (w / 2), Q + 2.2, z + dz, (s * Math.PI) / 2, 1.1, 2.1, litAt(dz + s * 9), true)
  // a roof lantern over the bell boards
  add('iron', box(4, 1.4, 2.4), M(x, Q + h + 3.4, z), C.ironGreen)
  for (const s of [-1, 1]) add('window', new THREE.PlaneGeometry(3.6, 0.9), M(x, Q + h + 3.45, z + s * 1.21, s < 0 ? Math.PI : 0), C.windowDim)
  add('slate', roof(4.4, 0.8, 2.8, 0.1, 0.15), M(x, Q + h + 4.1, z), '#9aa0aa')
  // lamps either side of the door
  for (const s of [-1, 1]) {
    add('iron', box(0.08, 0.08, 0.6), M(x + s * 1.7, Q + 3.0, fz + 1.0), C.iron)
    add('glow', cyl(0.16, 0.12, 0.42, 4), M(x + s * 1.7, Q + 2.75, fz + 1.28, Math.PI / 4), C.gas)
    add('iron', new THREE.ConeGeometry(0.28, 0.24, 4), M(x + s * 1.7, Q + 3.06, fz + 1.28, Math.PI / 4), C.iron)
  }
}

// ---------------------------------------------------------------- the semaphore mast (the take's, on the quay)
function semaphore(c, hb, root, x, z) {
  const { add } = c
  const H = 17
  add('stone', box(4, 0.5, 4), M(x, Q + 0.25, z), C.stoneDark)
  const y0 = Q + 0.5
  for (const [dx, dz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) add('iron', tubeAlong([[x + dx * 1.6, y0, z + dz * 1.6], [x + dx * 0.4, y0 + H, z + dz * 0.4]], 0.09, 2, 4), null, C.ironGreen)
  for (let y = 1.5; y < H; y += 2.2) {
    const s = 1.6 - (1.2 * y) / H
    const s2 = 1.6 - (1.2 * (y + 2.2)) / H
    for (const [ax, az, bx, bz] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) {
      add('iron', tubeAlong([[x + ax * s, y0 + y, z + az * s], [x + bx * s2, y0 + Math.min(H, y + 2.2), z + bz * s2]], 0.035, 1, 3), null, C.ironGreen)
      add('iron', tubeAlong([[x + ax * s, y0 + y, z + az * s], [x + bx * s, y0 + y, z + bz * s]], 0.035, 1, 3), null, C.ironGreen)
    }
  }
  add('iron', box(1.4, 0.2, 1.4), M(x, y0 + H, z), C.ironGreen)
  add('brass', new THREE.SphereGeometry(0.3, 10, 8), M(x, y0 + H + 0.4, z), C.brass)
  c.globe(x, y0 + H + 0.9, z, 0.22)
  // a ladder up the face
  for (const s of [-0.25, 0.25]) add('iron', box(0.04, H - 1, 0.04), M(x + s, y0 + (H - 1) / 2, z + 1.05 - 0.4), C.iron)
  const ys = [y0 + H - 1.5, y0 + H - 4.6, y0 + H - 7.7]
  const labels = ['IRQ 9 · acpi', 'IRQ 24 · eth0', 'IRQ 33 · nvme0']
  const face = (y) => 1.6 - (1.2 * (y - y0)) / H + 0.12
  ys.forEach((y, i) => {
    add('brass', cyl(0.18, 0.18, 0.3, 10), M(x, y, z + face(y) - 0.1, 0, Math.PI / 2), C.brass)
    c.globe(x + 0.7, y - 0.55, z + face(y) + 0.1, 0.12, i === 1 ? new THREE.Color(0.8, 3.4, 1.2) : new THREE.Color(3.4, 2.4, 1.0))
    c.sign(1.5, 0.36, [{ t: labels[i], f: FONTS.gill }], { bg: C.enamelNavy, fg: C.cream, ppm: 300 }, M(x, y - 0.8, z + face(y - 0.8), 0), false)
  })
  c.sign(3.2, 0.62, [{ t: 'IRQ MAST', f: FONTS.didot }, { t: 'an arm up: a device wants the kernel', f: FONTS.gill }], { bg: C.enamelNavy, fg: C.cream, sizes: [40, 20], ppm: 260 }, M(x, Q + 2.4, z + 1.75, 0), true)
  add('iron', box(3.4, 0.1, 0.1), M(x, Q + 2.75, z + 1.75), C.iron)
  // the arms (instanced; updateHarbour steps them with t)
  const geo = coloured([
    [box(3.2, 0.42, 0.06), M(1.85, 0, 0), '#e8dcc0'],
    [box(0.4, 0.44, 0.07), M(2.8, 0, 0), '#1b1d20'],
    [box(0.6, 0.18, 0.1), M(-0.15, 0, 0), '#1b1d20'],
    [cyl(0.22, 0.22, 0.08, 10), M(-0.55, 0, 0, 0, Math.PI / 2), '#1b1d20'],
  ])
  const arms = new THREE.InstancedMesh(geo, mats().heights, ys.length)
  arms.name = 'harbour:semaphore'
  hb.arms = { mesh: arms, list: ys.map((y, i) => ({ x: x + (i % 2 ? 0.3 : -0.3), y, z: z + face(y) + 0.06, side: i % 2 ? 1 : -1 })) }
  updateArms(hb, 0)
  arms.computeBoundingSphere()
  arms.boundingSphere.radius += 3
  root.add(arms)
}
function updateArms(hb, t) {
  const A = hb.arms
  if (!A) return
  A.list.forEach((a, i) => {
    const f = t * 0.5 + i * 1.7 + 0.3
    const step = Math.floor(f)
    const tgt = (s) => [0, 0.75, 0.4][Math.floor(hash(s * 3.1 + i) * 3)]
    const u = Math.min(1, (f - step) / 0.18)
    const e = u * u * (3 - 2 * u)
    const ang = tgt(step - 1) + (tgt(step) - tgt(step - 1)) * e
    A.mesh.setMatrixAt(i, M(a.x, a.y, a.z, a.side < 0 ? Math.PI : 0, 0, ang))
  })
  A.mesh.instanceMatrix.needsUpdate = true
}

// ---------------------------------------------------------------- the Device Registry: a records office, the uevent board
function registry(c, x, z) {
  const { add } = c
  const w = 18
  const d = 10
  const h = 6.5
  const fz = z + d / 2
  add('heights', box(w, h, d), M(x, Q + h / 2, z), STUCCO)
  add('stone', box(w + 0.3, 1.3, d + 0.3), M(x, Q + 0.65, z), C.stoneDark)
  for (let i = 0; i < 4; i++) add('stone', box(w + 0.32, 0.05, d + 0.32), M(x, Q + 0.3 + i * 0.3, z), '#8a8478')
  add('stone', box(w + 0.6, 0.45, d + 0.6), M(x, Q + h, z), C.stoneTrim)
  add('stone', box(w + 0.2, 0.9, d + 0.2), M(x, Q + h + 0.65, z), C.stoneTrim)
  add('iron', box(w - 0.4, 0.2, d - 0.4), M(x, Q + h + 1.0, z), '#3a3e44')
  // a portico on two columns
  for (const s of [-1, 1]) {
    add('stone', cyl(0.28, 0.32, 4.2, 14), M(x + s * 1.8, Q + 2.1, fz + 1.4), C.stoneTrim)
    add('stone', box(0.8, 0.3, 0.8), M(x + s * 1.8, Q + 0.15, fz + 1.4), C.stoneTrim)
  }
  add('stone', box(4.8, 0.7, 2.2), M(x, Q + 4.55, fz + 0.9), C.stoneTrim)
  c.sign(4.2, 0.55, [{ t: 'DEVICE REGISTRY', f: FONTS.didot }], { bg: C.enamelNavy, fg: C.gold, ppm: 260 }, M(x, Q + 4.55, fz + 2.02, 0), false)
  add('oak', box(1.6, 2.8, 0.12), M(x, Q + 1.4 + 0.3, fz + 0.02), '#3a4a3a')
  for (let i = 0; i < 3; i++) add('stone', box(3.6 - i * 0.4, 0.2, 0.6), M(x, Q + 0.1 + i * 0.2, fz + 1.9 - i * 0.3), C.stoneTrim)
  for (const sx of [-7, -4.6, 4.6, 7]) for (const f of [0, 1]) sash(c, x + sx, Q + 2.3 + f * 2.8, fz, 0, 1.0, 1.7, litAt(sx * 2 + f), false)
  // the uevent noticeboard on the quay: an oak board under a slate hood, slips pinned up
  const nx = 39.5
  const nz = 111
  for (const s of [-1, 1]) add('oak', box(0.16, 3.2, 0.16), M(nx + s * 1.8, Q + 1.6, nz), '#3a2a1c')
  add('oak', box(3.7, 2.2, 0.12), M(nx, Q + 2.0, nz), '#5a3a22')
  add('heights', box(3.4, 1.9, 0.04), M(nx, Q + 2.0, nz + 0.07), '#2a3a30')
  add('slate', box(4.1, 0.1, 0.8), M(nx, Q + 3.3, nz + 0.2, 0, -0.3), '#9aa0aa')
  c.sign(2.6, 0.42, [{ t: 'UEVENTS · NEW ARRIVALS', f: FONTS.gill }], { bg: C.enamelGreen, fg: C.cream, ppm: 300 }, M(nx, Q + 2.7, nz + 0.1, 0), false)
  const notes = [
    ['add', '/devices/pci0000:00', '/nvme/nvme0'],
    ['add', 'net · eth0', 'driver e1000e'],
    ['change', 'block · nvme0n1', 'DISK_FULL=1'],
    ['add', 'usb · 1-1', 'usb1 · 16G'],
    ['add', 'sound · card0', 'snd0'],
    ['bind', 'input · event0', 'input0'],
  ]
  notes.forEach((l, i) => {
    const px = nx - 1.1 + (i % 3) * 1.1
    const py = Q + 2.1 - Math.floor(i / 3) * 0.72
    c.plate(0.9, 0.6, slip(l), M(px, py, nz + 0.1, 0, 0, (hash(i * 3.3) - 0.5) * 0.12), { ppm: 300, back: false })
  })
  c.lamp(nx + 2.4, Q, nz + 0.2, Math.PI)
}

// ---------------------------------------------------------------- the take's hand crane (Module Quay)
function handCrane(c, x, z) {
  const { add } = c
  add('iron', cyl(0.8, 1.1, 1.2, 12), M(x, Q + 0.6, z), C.ironGreen)
  add('iron', cyl(0.35, 0.45, 5.5, 10), M(x, Q + 3.9, z), C.ironGreen)
  add('iron', tubeAlong([[x, Q + 6.4, z], [x + 2, Q + 8.4, z + 2.4], [x + 3.6, Q + 9.4, z + 5.0]], 0.18, 10, 6), null, C.ironGreen)
  add('iron', tubeAlong([[x, Q + 2.4, z], [x + 2.0, Q + 5.6, z + 2.6], [x + 3.6, Q + 9.2, z + 5.0]], 0.1, 10, 5), null, C.ironGreen)
  add('brass', cyl(0.5, 0.5, 0.5, 14), M(x - 0.6, Q + 2.2, z, 0, 0, Math.PI / 2), C.brass)
  add('iron', cyl(0.02, 0.02, 5.4, 4), M(x + 3.6, Q + 6.5, z + 5), C.iron)
  add('iron', new THREE.TorusGeometry(0.25, 0.05, 6, 12, Math.PI * 1.5), M(x + 3.6, Q + 3.6, z + 5), C.iron)
}

// ---------------------------------------------------------------- the NIC Pier
function nicPier(c, out) {
  const { add } = c
  const px = 152
  const z0 = Z.water
  const z1 = 162
  const zc = (z0 + z1) / 2
  const L = z1 - z0
  // the deck (planked, walkable at the quay's height), its stringers, iron piles and bracing
  add('oak', box(10, 0.3, L), M(px, Q - 0.15, zc), '#8a6c4a')
  add('iron', box(10.2, 0.5, 0.3), M(px, Q - 0.5, z1), C.iron)
  for (const s of [-1, 1]) add('iron', box(0.3, 0.5, L), M(px + s * 5, Q - 0.5, zc), C.iron)
  for (let z = z0 + 4; z <= z1; z += 6) {
    for (const s of [-4.6, 4.6]) add('iron', cyl(0.24, 0.28, 7, 8), M(px + s, Q - 4.3, z), C.iron)
    add('iron', tubeAlong([[px - 4.6, -2.5, z], [px + 4.6, Q - 0.6, z]], 0.06, 1, 3), null, C.iron)
    add('iron', tubeAlong([[px + 4.6, -2.5, z], [px - 4.6, Q - 0.6, z]], 0.06, 1, 3), null, C.iron)
  }
  // railings, with gaps at the landing stages
  for (const s of [-1, 1]) {
    const x = px + s * 4.85
    for (let z = z0 + 2; z <= z1; z += 2) {
      if (s < 0 && z > 136 && z < 146) continue
      add('iron', box(0.06, 1.0, 0.06), M(x, Q + 0.5, z), C.iron)
    }
    for (const [a, b] of s < 0 ? [[z0 + 2, 136], [146, z1]] : [[z0 + 2, z1]]) add('iron', box(0.08, 0.08, b - a), M(x, Q + 1.0, (a + b) / 2), C.ironGreen)
  }
  add('oak', box(3.6, 0.1, 1.4), M(px - 6.6, Q + 0.18, 141, 0, 0, 0.05), '#7a5a3a')
  for (const z of [131, 151])
    for (const s of [-1, 1]) {
      c.lamp(px + s * 4.7, Q, z, s < 0 ? Math.PI / 2 : -Math.PI / 2)
      c.pool.push([px + s * 4.2, Q, z, 4.5])
      out.streaks.push([px + s * 5.6, z, 0.8, 7])
    }
  // the pier-head: a small shelter, a green light
  add('oak', box(4.2, 2.4, 3), M(px, Q + 1.2, z1 - 2.4), '#3a4a3a')
  add('slate', roof(4.6, 1.0, 3.4, 0.1, 0.2), M(px, Q + 2.4, z1 - 2.4), '#9aa0aa')
  for (const s of [-1, 1]) c.add('window', new THREE.PlaneGeometry(1.4, 0.8), M(px + s * 2.11, Q + 1.5, z1 - 2.4, (s * Math.PI) / 2), C.windowLit)
  add('iron', cyl(0.08, 0.1, 3.6, 8), M(px + 3.8, Q + 1.8, z1 - 0.6), C.ironGreen)
  c.globe(px + 3.8, Q + 3.8, z1 - 0.6, 0.3, new THREE.Color(0.7, 3.6, 1.3))
  out.streaks.push([px + 3.8, z1 + 1, 0.7, 8])
  // the gateway at the pier root: an iron arch with the enamel name
  for (const s of [-1, 1]) {
    add('iron', cyl(0.14, 0.18, 4.4, 8), M(px + s * 4.6, Q + 2.2, z0 + 1.2), C.ironGreen)
    add('brass', new THREE.SphereGeometry(0.16, 8, 6), M(px + s * 4.6, Q + 4.5, z0 + 1.2), C.brass)
  }
  add('iron', new THREE.TorusGeometry(4.6, 0.08, 4, 24, Math.PI), M(px, Q + 3.8, z0 + 1.2, 0, 0, 0, 1, 0.3, 1), C.ironGreen)
  c.sign(4.0, 0.7, [{ t: 'NIC PIER', f: FONTS.didot }, { t: 'eth0 · wlan0 · packets outward', f: FONTS.gill }], { bg: C.enamelGreen, fg: C.gold, sizes: [44, 18], ppm: 240 }, M(px, Q + 3.95, z0 + 1.2, 0), true)
  // cables heading out to sea (the rest of the network)
  for (let i = 0; i < 3; i++) {
    const cr = new THREE.CatmullRomCurve3([new THREE.Vector3(px - 2 + i * 2, Q - 0.6, z1 - 1), new THREE.Vector3(px - 1 + i * 3, -0.25, z1 + 14), new THREE.Vector3(px + 6 + i * 6, -0.4, 236)])
    add('iron', new THREE.TubeGeometry(cr, 30, 0.14, 5, false), null, '#1b1d20')
  }
  // the station on the quay: booking office for packets
  const sx = 140
  const sz = 98
  add('heights', box(16, 6, 8), M(sx, Q + 3, sz), STUCCO)
  add('stone', box(16.3, 0.8, 8.3), M(sx, Q + 0.4, sz), C.stoneDark)
  add('stone', box(16.5, 0.35, 8.5), M(sx, Q + 6, sz), C.stoneTrim)
  add('slate', roof(16, 2.4, 8, 0.15, 0.3), M(sx, Q + 6.15, sz), '#9aa0aa')
  for (const s of [-1, 1]) add('heights', gable(0.3, 2.4, 8), M(sx + s * 7.85, Q + 6.15, sz), STUCCO)
  // an iron-and-glass canopy over the platform side
  add('iron', box(16, 0.12, 2.6), M(sx, Q + 3.6, sz + 5.3, 0, 0.12), C.ironGreen)
  for (const dx of [-7, -2.3, 2.3, 7]) add('iron', cyl(0.07, 0.09, 3.5, 8), M(sx + dx, Q + 1.75, sz + 6.4), C.ironGreen)
  for (const dx of [-6, -3.6, -1.2, 1.2, 3.6, 6]) sash(c, sx + dx, Q + 2.0, sz + 4, 0, 1.0, 1.7, litAt(dx * 4.1 + 3), true)
  for (const dx of [-6, -2, 2, 6]) sash(c, sx + dx, Q + 4.6, sz + 4, 0, 0.9, 1.3, litAt(dx * 2.3 + 7), false)
  c.sign(5.6, 0.8, [{ t: 'NIC PIER · BOOKING HALL', f: FONTS.didot }, { t: 'network drivers · e1000e · iwlwifi', f: FONTS.gill }], { bg: C.enamelNavy, fg: C.cream, sizes: [40, 18], ppm: 220 }, M(sx, Q + 5.25, sz + 4.12, 0), false)
}

// ---------------------------------------------------------------- the Boot Lighthouse, on its rock offshore
function lighthouse(c, out, x, z) {
  const { add } = c
  // the rock: a heap of weathered stone, the landing, the plinth (top at y 6)
  const rocks = [[0, -2, 0, 9, 0.2], [5, -3, 3, 6, 1.1], [-5, -3, -2, 6.5, 2.3], [2, -3.5, -6, 5.5, 3.1], [-3, -3, 5, 5, 4.2]]
  for (const [dx, y, dz, r, a] of rocks) add('heights', new THREE.DodecahedronGeometry(r, 0), M(x + dx, y, z + dz, a, a * 0.7, a * 0.3, 1, 0.62, 1), '#6e6a62')
  add('stone', cyl(3.6, 4.2, 3.0, 20), M(x, 4.5, z), '#8a8478')
  add('stone', cyl(3.8, 3.8, 0.3, 20), M(x, 6.0, z), C.stoneTrim)
  // steps down to a landing stage on the south side
  for (let i = 0; i < 6; i++) add('stone', box(1.6, 0.3, 0.7), M(x + 2.6, 5.7 - i * 0.6, z + 3.6 + i * 0.6), C.stoneDark)
  add('oak', box(3.2, 0.25, 2.4), M(x + 2.6, 1.0, z + 8.0), '#5a4a38')
  for (const s of [-1, 1]) add('iron', cyl(0.1, 0.1, 2.6, 6), M(x + 2.6 + s * 1.4, 0, z + 9.0), C.iron)
  // the tower: tapering stucco, two iron-dark bands, small lit windows, a door
  add('heights', cyl(1.9, 2.7, 14.4, 24), M(x, 6.15 + 7.2, z), '#ddd4c2')
  const rT = (y) => 2.7 - (y - 6.15) * (0.8 / 14.4)
  for (const y of [10.5, 16.2]) add('heights', cyl(rT(y + 0.7) + 0.05, rT(y - 0.7) + 0.05, 1.4, 24), M(x, y, z), '#1e2228')
  add('oak', box(0.9, 1.9, 0.2), M(x, 6.15 + 0.95, z + 2.62, 0, -0.03), '#3a4a3a')
  for (const [y, a] of [[9, 0.3], [13.4, 2.6], [17.8, 0.9]]) {
    const r = 2.7 - (y - 6.15) * 0.055
    add('window', new THREE.PlaneGeometry(0.4, 0.7), M(x + Math.sin(a) * (r + 0.02), y, z + Math.cos(a) * (r + 0.02), a), C.windowLit)
  }
  // the gallery: corbels, a stone floor, an iron railing
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2
    add('stone', box(0.3, 0.6, 0.7), M(x + Math.sin(a) * 1.95, 20.2, z + Math.cos(a) * 1.95, a), C.stoneTrim)
  }
  add('stone', cyl(2.7, 2.2, 0.35, 24), M(x, 20.6, z), C.stoneTrim)
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2
    add('iron', box(0.04, 0.9, 0.04), M(x + Math.sin(a) * 2.6, 21.2, z + Math.cos(a) * 2.6), C.iron)
  }
  add('iron', new THREE.TorusGeometry(2.6, 0.04, 4, 32), M(x, 21.65, z, 0, Math.PI / 2), C.iron)
  // the lantern: a glazed gas lamp at 22.8 (cold_open.beam.js), iron astragals, a copper dome
  add('iron', cyl(1.75, 1.75, 0.6, 16), M(x, 21.1, z), C.iron)
  add('glow', cyl(1.45, 1.45, 2.6, 16), M(x, 22.8, z), new THREE.Color(3.2, 2.4, 1.3))
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2
    add('iron', box(0.08, 2.7, 0.08), M(x + Math.sin(a) * 1.5, 22.8, z + Math.cos(a) * 1.5), C.iron)
  }
  add('iron', new THREE.TorusGeometry(1.5, 0.05, 4, 24), M(x, 23.1, z, 0, Math.PI / 2), C.iron)
  add('heights', new THREE.SphereGeometry(1.75, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), M(x, 24.1, z, 0, 0, 0, 1, 0.75, 1), '#7fae9a')
  add('iron', cyl(1.8, 1.8, 0.14, 16), M(x, 24.15, z), C.iron)
  // a brass rim to the dome, and the lamp's spill on its underside
  add('brass', new THREE.TorusGeometry(1.82, 0.07, 5, 28), M(x, 24.24, z, 0, Math.PI / 2), C.brass)
  add('glow', new THREE.TorusGeometry(1.6, 0.05, 4, 24), M(x, 24.05, z, 0, Math.PI / 2), C.gasSmall)
  add('brass', new THREE.SphereGeometry(0.22, 10, 8), M(x, 25.6, z), C.brass)
  add('iron', cyl(0.03, 0.03, 1.4, 4), M(x, 26.3, z), C.iron)
  add('brass', box(0.8, 0.26, 0.03), M(x + 0.28, 26.75, z), C.brass)
  out.lampsH.push(new THREE.Vector3(x, 22.8, z))
  out.lights.push({ pos: [x + 1.2, 22.4, z + 2.6], color: 0xffc070, intensity: 30, distance: 16 })
  out.streaks.push([x, z + 2, 4, 25]) // a glitter path, not a crisp bar
  // the keeper's cottage on the rock, a lit window, a chimney
  const kx = x - 4.8
  const kz = z + 1.5
  // a masonry terrace under it, down into the rock (it hung over the sea)
  add('stone', box(4.4, 6.5, 3.8), M(kx, 2.85, kz), C.stoneDark)
  add('stone', box(4.7, 0.25, 4.1), M(kx, 6.0, kz), C.stoneTrim)
  add('heights', box(3.6, 2.6, 3.0), M(kx, 6.1 + 1.3, kz), '#ddd4c2')
  add('slate', roof(3.6, 1.2, 3.0, 0.12, 0.2), M(kx, 6.1 + 2.6, kz), '#9aa0aa')
  for (const s of [-1, 1]) add('heights', gable(0.2, 1.2, 3.0), M(kx + s * 1.7, 6.1 + 2.6, kz), '#ddd4c2')
  c.add('window', new THREE.PlaneGeometry(0.7, 0.8), M(kx + 0.6, 6.1 + 1.5, kz + 1.52), C.windowLit)
  add('brick', box(0.5, 1.4, 0.5), M(kx - 1.1, 6.1 + 3.3, kz - 0.4), BRICK)
  out.chimneys.push(new THREE.Vector3(kx - 1.1, 6.1 + 4.0, kz - 0.4))
  c.sign(1.8, 0.5, [{ t: 'BOOT LIGHT', f: FONTS.didot }, { t: 'firmware · the first light', f: FONTS.gill }], { bg: C.enamelGreen, fg: C.gold, sizes: [40, 16], ppm: 260 }, M(x + 0.0, 8.6, z + 2.6, 0, -0.05), false)
}

// ================================================================ per frame
export function updateHarbour(out, t) {
  const hb = out.harbour
  for (const g of out.ships) {
    const ph = g.userData.phase || 0
    const k = Math.min(1, 12 / (g.userData.len || 12))
    g.position.y = Math.sin(t * 0.9 + ph) * 0.18 * k - 0.05
    g.rotation.z = Math.sin(t * 0.7 + ph * 1.3) * 0.012 * k
    g.rotation.x = Math.sin(t * 0.55 + ph) * 0.008 * k
  }
  if (!hb) return
  for (const p of hb.paddles) p.rotation.z = -t * 0.35
  updateArms(hb, t)
}
