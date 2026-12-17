// MOTHERBOARD TOWN, the film city: THE HARBOUR (hardware), the board's front edge and the bench.
//
// The plan's steam-packet quay, redrawn as the plated front edge of the
// motherboard with its hardware moored along it on the cutting mat (the film's
// sea). Every position is the plan's; nothing the director reads moves.
//
//   the quay      plated edge strip (gold lip, castellations, test-pin bollards
//                 on the plan's bollard marks), traces under mask to every device
//   nvme0         an M.2 2280 card in its socket on the bench, screwed down on a
//                 brass standoff at the stern (claims 'ship:nvme0'): heat-sink
//                 fins that breathe and pant under pressure, a 10-segment fill
//                 gauge standing on the card (the Plimsoll mark: 90 % at the top
//                 of the film, 100 % from the failed save with its top segment
//                 red for ENOSPC, 68 % once the free-wave reaches it), an ACT LED
//   storage docks the three bonded stores as 3D NAND die stacks (/boot, /,
//                 nvme0n1), a used-blocks LED on every die
//   DMA engines   (the plan's cranes) two machines on spider legs that lift
//                 block chips from their pallets onto the card's write ports.
//                 Full: they hover with a block over the card, try, the block
//                 flashes red (ENOSPC), and they lift it back; the free-wave
//                 lets them work again
//   write packets light along the PCIe flex into the socket; full, they flash
//                 red at the socket and fall onto the mat (ENOSPC)
//   IRQ bells     buzzers on header-pin towers (claims 'harbour:bells' and
//                 'harbour:ripples'): paper.bell(key).ring shakes them, lights
//                 their lamp and sends sound rings over the quay
//   exchange      the Interrupt Exchange as an upright riser card (the IOAPIC,
//                 one lamp per IRQ line); the IRQ mast a tinned-wire lattice with
//                 the plan's semaphore arms as flags (claims 'harbour:semaphore')
//   eth0          the RJ45 jack at the NIC pier, its patch lead out across the
//                 mat to a ferrite clamp (the eth0 tug) and away, a vine wound
//                 round it, packets both ways; the PHY and its magnetics
//   the fleet     usb1 a flash stick, snd0 a speaker on the bench (its cone
//                 moves), input0 a key-switch breakout (keys press), swap an SD
//                 card stacked with swapped-out pages, modprobe a breakout on
//                 dupont leads, wlan0 an M.2 2230 card with two antennas
//   the lighthouse a standoff tower on a round island card (coin cell, boot
//                 flash), the lantern a light pipe at 22.8 (cold_open.beam.js)
//   the bench     the cutting mat (claims the plan's 'sea' and its skirts)
//   life          LED lamps on the plan's quay-lamp marks, blossom beds, a
//                 coral head, a capacitor grove, porters carrying blocks to the
//                 DMA pallets (they queue while full; bounced writes walk home
//                 with a red slip), grazer herds, barnacles (0402s colonising
//                 the card, the socket and the quay lip, stalled near the disk)
//
// OUT-CONTRACT  buildHarbour(K) -> {
//   name: 'harbour',
//   quay, bench,          the quay strip (top Y.quay) and the cutting mat (Y.sea)
//   update?(state), sync?(), draw?(t, sys, camera)
// }
// Kept: the anchors (nvme0.ship, harbour.ships, ship.*, swap.barge, bell.*,
// boot.lighthouse, nic.pier, ...) are the plan's; the bells ring from
// paper.bell(key) (set by the plan and the director); the lighthouse lamp is
// at (-182, 22.8, 168) where cold_open.beam.js starts its beam.
import * as THREE from 'three'
import { slab, fr4Mat, cuttingMat, Pool, GEO, compose, rodM, smooth, clamp01, frac, lerp, hash, lin, RED, mat, G, Build, decal, FONTS, polyLen, polyAt } from './kit.js'
import * as P from './harbour.parts.js'

const V = (x, y, z) => new THREE.Vector3(x, y, z)
const GREY = lin(0.045, 0.045, 0.047) // a shut LED: grey glass
const AMBER = lin(2.6, 1.25, 0.28)
const AMBER_DIM = lin(0.9, 0.42, 0.09)
const GREEN = lin(0.4, 2.6, 0.7)
const COOL = lin(0.9, 1.6, 2.8)
const WARM = lin(2.3, 1.5, 0.75)
const EYE_OK = lin(0.5, 3.2, 1.0)
const EYE_BUSY = lin(3.4, 1.9, 0.5)
const EYE_DIM = lin(0.35, 0.2, 0.06)
const SLIP = lin(0.42, 0.012, 0.018) // a bounced write's reject slip: a deep red (RED.slip reads pink on the lit paper)
const LEGS6 = [0.7, 1.57, 2.44, -0.7, -1.57, -2.44]

export function buildHarbour(K) {
  const { M, BOARD, Y, Z, life, paper, plan } = K
  const X = BOARD.XW
  const Q = Y.quay
  const ZW = Z.water
  const root = new THREE.Group()
  root.name = 'board:harbour'
  K.root.add(root)
  if (!M.hbSilicon) M.hbSilicon = new THREE.MeshStandardMaterial({ color: '#2b2f3a', metalness: 0.55, roughness: 0.22 })
  // the heat sink: dark machined aluminium (not anodised blue), its fin tops cut bright
  if (!M.hbSink) M.hbSink = new THREE.MeshStandardMaterial({ color: '#2a2e35', metalness: 0.65, roughness: 0.55 })
  const finTopMat = new THREE.MeshStandardMaterial({ color: '#a4a8ae', metalness: 1, roughness: 0.4 })

  // ---------------------------------------------------------------- the quay strip and the bench
  const s = new THREE.Shape()
  s.moveTo(-X, -ZW)
  s.lineTo(X, -ZW)
  s.lineTo(X, -Z.quay)
  s.lineTo(-X, -Z.quay)
  s.closePath()
  const quay = slab(s, Q - 1, 1, M.maskG, fr4Mat('#1f6e45', 1))
  quay.name = 'board:quay'
  M.mat.map = cuttingMat()
  M.mat.map.repeat.set(3000 / 50, 3000 / 50)
  M.mat.roughness = 0.8
  const bench = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), M.mat)
  bench.rotation.x = -Math.PI / 2
  bench.position.y = Y.sea - 0.02
  bench.receiveShadow = true
  bench.name = 'board:bench'
  root.add(quay, bench)

  // ---------------------------------------------------------------- what the district draws itself
  // the plan's water and its skirt walls (the bench is the cutting mat), every
  // ship, the bells, their ripples and the semaphore arms
  K.claim('sea')
  K.claim((o) => o.isMesh && !o.name && o.material?.isMeshBasicMaterial && o.material.color?.getHex() === 0x060b12)
  K.claim((o) => /^ship:/.test(o.name) || o.name === 'swapbarge')
  K.claim('harbour:bells')
  K.claim('harbour:ripples')
  K.claim('harbour:semaphore')
  // the skin: only the terrace riser in section and the bell ropes up to the
  // Theatre (the plan's quay buildings are all rebuilt below as hardware)
  {
    const all = plan.statics.slice()
    plan.statics.length = 0
    plan.statics.push(...all.filter((st) => /^(cut|stoneK|kernel)/.test(st.mat)))
    K.skin('harbour')
    plan.statics.length = 0
    plan.statics.push(...all)
  }

  // one Build that casts the key light's shadow (the big parts) and one that
  // does not (pads, beads, pins, traces, glass, emitters): each material is one
  // draw call, the small ones skip the shadow pass. A few one-off finishes fold
  // into their nearest neighbour to keep the material count down.
  const b = K.build()
  const bD = K.build({ shadows: false })
  // (no navy here: navy is user space; the add-in cards are black, the kernel's own green)
  const REMAP = { substrate: 'maskK', lcdBezel: 'nickelBrushed', alu: 'nickelBrushed', rubber: 'plastic', stalk: 'tin', ferrite: 'epoxyMid' }
  const SHADOW = new Set(['maskK', 'maskG', 'plastic', 'epoxy', 'nickel', 'nickelBrushed', 'brass', 'hbSink', 'hbSilicon', 'cream', 'cable'])
  {
    const addS = b.addM.bind(b)
    b.addM = (key, geo, m) => {
      const k = REMAP[key] || key
      if (SHADOW.has(k)) return addS(k, geo, m)
      bD.base = b.base
      return bD.addM(k, geo, m)
    }
  }
  // labels: the decal atlas is shared by every district (2048 px square), so
  // each label is rasterised only as large as it is ever seen
  const atlas0 = K.atlas.y
  const pxFor = (h) => Math.max(22, Math.min(52, Math.round(h * 28)))
  const kSilk = (str, x, y, z, h, o = {}) => K.silk(str, x, y, z, h, { px: pxFor(h), ...o })
  const kLaser = (str, x, y, z, h, o = {}) => K.laser(str, x, y, z, h, { ...o, px: pxFor(h) })
  const at = (n) => paper.anchor(n)
  const silk = (str, x, z, h, o = {}) => kSilk(str, x, Q + 0.02, z, h, o)

  // ---------------------------------------------------------------- own pools: indicator LEDs, fins, barnacles, buzzers, flags, keycaps, rings
  const glowI = new THREE.MeshBasicMaterial({ color: 0xffffff })
  glowI.userData.glow = true
  const pools = []
  const pool = (name, geo, material, cap, o) => {
    const p = new Pool(`hb:${name}`, geo, material, cap, o)
    root.add(p.mesh)
    pools.push(p)
    return p
  }
  const HL = pool('led', GEO.cbox, glowI, 160, { color: true, shadow: false })
  const FIN = pool('fin', GEO.box, M.hbSink, 30)
  const FINTOP = pool('fintop', GEO.box, finTopMat, 30, { shadow: false })
  // barnacles: 0201s, a coloured body and two bright tin end caps (one instance each)
  const barnMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5, metalness: 0.15 })
  const BARN = pool('barn', GEO.box, barnMat, 520, { color: true, shadow: false })
  const capGeo = (() => {
    const g = [-0.5, 0.5].map((sx) => new THREE.BoxGeometry(0.2, 1.06, 1.06).translate(sx, 0.5, 0).toNonIndexed())
    for (const q of g) q.deleteAttribute('uv')
    return mergeAll(g)
  })()
  const BCAP = pool('bcap', capGeo, M.tin, 520, { shadow: false })
  // the storage docks' regrown dies (the flush after the free-wave)
  const DIE = pool('die', GEO.box, M.hbSilicon, 3, { shadow: false })
  const buzzGeo = (() => {
    const body = new THREE.CylinderGeometry(1.3, 1.3, 1.3, 28, 1, false).translate(0, 0.65, 0)
    const lip = new THREE.TorusGeometry(0.42, 0.1, 6, 18).rotateX(Math.PI / 2).translate(0, 1.32, 0)
    const pins = new THREE.BoxGeometry(0.16, 0.5, 0.16).translate(0.5, -0.2, 0)
    const g = [body, lip, pins].map((q) => q.toNonIndexed())
    for (const q of g) q.deleteAttribute('uv')
    return mergeAll(g)
  })()
  const BUZZ = pool('buzz', buzzGeo, M.plastic, 2, { shadow: false })
  const flagGeo = (() => {
    const a = new THREE.BoxGeometry(3.2, 0.42, 0.08).translate(1.85, 0, 0)
    const c = new THREE.BoxGeometry(0.6, 0.18, 0.12).translate(-0.15, 0, 0)
    const g = [a, c].map((q) => q.toNonIndexed())
    for (const q of g) q.deleteAttribute('uv')
    return mergeAll(g)
  })()
  const FLAG = pool('flag', flagGeo, M.flex, 3, { shadow: false })
  const KEY = pool('key', GEO.rbox, M.cream, 3, { shadow: false })
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
  ringMat.userData.glow = true
  const RING = pool('ring', new THREE.RingGeometry(0.9, 1.0, 64).rotateX(-Math.PI / 2), ringMat, 12, { color: true, shadow: false })
  // sound bands: thin open cylinders expanding round a ringing buzzer (they read edge-on from any lens)
  const BAND = pool('band', new THREE.CylinderGeometry(1, 1, 1, 48, 1, true), ringMat, 8, { color: true, shadow: false })
  // the DMA engines' arm links: brushed steel (tin rods catch the softbox in a streak)
  const armMat = new THREE.MeshStandardMaterial({ color: '#55585e', metalness: 0.35, roughness: 0.6 })
  const ARM = pool('arm', GEO.cbox, armMat, 0, { dyn: 48, shadow: false })

  // an indicator LED: a fixed slot at a fixed matrix; colour per frame
  const ledM = []
  const led = (m) => {
    const i = HL.alloc()
    ledM[i] = m
    return i
  }
  const col = new THREE.Color()
  const L = new THREE.Matrix4()
  const Cm = new THREE.Matrix4()

  // ================================================================ the quay itself
  P.quayDress(b, K)
  silk('HARBOUR  ·  EDGE CONNECTORS', -36, 95.4, 1.6, { track: 0.2 })
  silk('KERNEL CITY  MAINBOARD  REV 6.12', 186, 106, 1.5, { track: 0.15, ry: Math.PI / 2 })
  // traces from the terrace down to every socket, under mask
  P.maskTraces(b, [
    { pts: [[-176, 90.4], [-176, 106], [-174, 108], [-174, 110.4]], n: 4, gap: 0.9, w: 0.45 }, // PCIe to nvme0's flex
    { pts: [[-60, 90.4], [-60, 104], [-96, 116], [-104, 119.6]], n: 2, w: 0.5 }, // swap
    { pts: [[-30, 90.4], [-30, 106], [-58, 118], [-60, 120]], n: 1, w: 0.5 }, // input0
    { pts: [[-14, 90.4], [-14, 96], [-6, 99]], n: 3, gap: 1.1, w: 0.5 }, // the exchange slot
    { pts: [[30, 90.4], [30, 110], [40, 118.4]], n: 2, w: 0.5 }, // snd0
    { pts: [[70, 90.4], [70, 104], [96, 114], [96, 116.5]], n: 2, w: 0.5 }, // usb1
    { pts: [[104, 90.4], [104, 106], [113, 112], [113, 117.6]], n: 3, gap: 1.0, w: 0.45 }, // modprobe header
    { pts: [[120, 90.4], [120, 96], [128, 100]], n: 4, gap: 0.9, w: 0.45 }, // the PHY
    { pts: [[141, 104], [141, 118], [141, 120.4]], n: 2, gap: 1.1, w: 0.5 }, // wlan0
  ], Q)
  // veins: packets along the busiest traces (warm, the motherboard's kind)
  life.vein({ pts: [[-176, 90.4], [-176, 106], [-174, 108], [-174, 110.4]], y: Q, w: 0.7, speed: 8, spacing: 9, kind: 0 })
  life.vein({ pts: [[120, 90.4], [120, 96], [128, 100]], y: Q, w: 0.7, speed: 11, spacing: 8, kind: 0 })
  life.vein({ pts: [[-14, 90.4], [-14, 96], [-6, 99]], y: Q, w: 0.6, speed: 9, spacing: 10, kind: 0 })

  // ================================================================ nvme0, the M.2 card
  const ship = at('nvme0.ship')
  const card = P.m2Card(b, K, { x0: ship.x - 22, L: 46, zc: ship.z, W: 14, y0: 2.0 })
  // the name on the spreader's sticker
  kLaser('nvme0', card.label[0] - 4.6, card.label[1], card.label[2], 0.78, { face: 'wall', fg: P.INK, weight: 800 })
  kLaser('100G  ·  PCIe x4  ·  n1p2 /', card.label[0] + 2.6, card.label[1], card.label[2], 0.42, { face: 'wall', fg: '#2a3038' })
  kSilk('nvme0   M.2 2280  KEY M', ship.x - 4, card.top + 0.02, ship.z + 5.6, 1.1, { track: 0.08 })
  kLaser('NVMe CTRL', ship.x - 13, card.top + 1.17, ship.z - 1.6, 0.7)
  const gaugeLeds = card.gauge.map((m) => led(m))
  const actLed = led(card.act)
  // the gauge's face: USE%, a tick and a figure every half, and the df readout strip (harbour.js swaps its lines)
  {
    const G2 = card.g
    const tx = G2.segX + 1.55
    kSilk('USE%', G2.segX, G2.top - 0.3, G2.face + 0.02, 0.3, { face: 'wall', track: 0.04 })
    for (const [k, str] of [[9, '100'], [4, '50'], [0, '10']]) {
      const y = G2.seg0 + k * G2.pitch
      b.box('cream', G2.segX + 1.28, y, G2.face + 0.01, 0.3, 0.06, 0.02)
      kSilk(str, tx + 0.18, y, G2.face + 0.02, 0.3, { face: 'wall' })
    }
    for (let k = 0; k < 10; k++) if (k % 5 !== 4 && k !== 0 && k !== 9) b.box('cream', G2.segX + 1.22, G2.seg0 + k * G2.pitch, G2.face + 0.01, 0.16, 0.04, 0.02)
  }
  // the readout: one small decal mesh per df state, only the true one shown
  const readout = [
    ['86G / 100G', '9G AVAIL', '#e4e4da'],
    ['90G / 100G', '5G AVAIL', '#e4e4da'],
    ['93G / 100G', '2G AVAIL', '#e8c070'],
    ['95G / 100G', '0 AVAIL', '#e04a3a'],
    ['64G / 100G', '31G AVAIL', '#e4e4da'],
  ].map(([a, c, fg]) => {
    const nb = new Build()
    const G2 = card.g
    decal(nb, 'decal', K.atlas.text(a, { px: 30, font: FONTS.laser, fg: '#e4e4da', weight: 700 }), G2.x, G2.read + 0.33, G2.face + 0.03, 0.5, { face: 'wall' })
    decal(nb, 'decal', K.atlas.text(c, { px: 26, font: FONTS.laser, fg, weight: 700 }), G2.x, G2.read - 0.33, G2.face + 0.03, 0.42, { face: 'wall' })
    const ms = nb.meshes(M, { shadows: false })
    for (const m of ms) {
      m.name = 'board:harbour:readout'
      m.visible = false
      root.add(m)
    }
    return ms
  })
  life.storage(ship.x, ship.z, 26, 1, Y.lower)
  // the fins: a comb of low plates over the flash, each its own breath, their tops cut bright
  const fins = []
  const finH = (x) => 1.3 + 0.45 * Math.sin(Math.PI * clamp01((x - card.hs.x0) / (card.hs.x1 - card.hs.x0)))
  {
    const n = 24
    const span = card.hs.x1 - card.hs.x0 - 0.6
    for (let i = 0; i < n; i++) {
      const x = card.hs.x0 + 0.3 + i * (span / (n - 1))
      fins.push({ i: FIN.alloc(), it: FINTOP.alloc(), x, z: ship.z, h: finH(x), w: card.hs.z1 - card.hs.z0, k: i })
    }
  }
  // the PCIe flex from the quay up onto the socket: the gangway
  const flexCurve = new THREE.CatmullRomCurve3([V(ship.x - 24, Q + 0.07, 111.6), V(ship.x - 24, Q + 0.07, 118.5), V(ship.x - 24, Q + 0.9, 121.2), V(ship.x - 24, card.top + 1.35, 122.6), V(ship.x - 24, card.top + 1.36, 124.8)], false, 'centripetal')
  b.addM('kapton', P.ribbonGeo(flexCurve, 4.2, V(1, 0, 0), 40, 0.1), new THREE.Matrix4())
  for (const dx of [-1.4, -0.47, 0.47, 1.4]) {
    const c2 = new THREE.CatmullRomCurve3(flexCurve.points.map((p) => p.clone().add(V(dx, 0.07, 0))), false, 'centripetal')
    b.addM('copper', P.ribbonGeo(c2, 0.32, V(1, 0, 0), 40, 0.04), new THREE.Matrix4())
  }
  // the write ports on the card's quay-side strip where the DMA engines lay blocks
  const ports = [V(ship.x - 10, card.top, 123.9), V(ship.x + 10, card.top, 123.9)]
  for (const p of ports) {
    b.box('gold', p.x, p.y + 0.02, p.z, 2.6, 0.04, 1.8)
    b.addM('solder', P.BEAD, mat(p.x - 1.0, p.y + 0.06, p.z, 0, 0, 0, 0.3, 0.12, 0.3))
  }

  // ================================================================ the storage docks: three die stacks
  const towers = [
    { x: -180, n: 9, name: '/boot', sub: 'nvme0n1p1', use: () => 0.34 },
    { x: -164, n: 16, name: '/', sub: 'nvme0n1p2', root: true },
    { x: -148, n: 16, name: 'STORAGE DOCKS', sub: 'nvme0n1  ·  block devices', whole: true },
  ].map((T) => {
    const r = P.partitionTower(b, K, { x: T.x, z: 100, n: T.n })
    // the lid: its mark at the front, the back half left bare for the layer the flush grows
    const lidZ = 100 - T.n * 0.15
    const lidD = 9 - T.n * 0.15
    kLaser(T.name, T.x, r.top + 0.02, lidZ + lidD * 0.22, T.name.length > 6 ? 1.0 : 2.0, { fg: '#8e939b' })
    silk(T.name, T.x, r.front + 2.0, T.name.length > 6 ? 1.2 : 1.8, { track: 0.08 })
    silk(T.sub, T.x, r.front + 3.6, 0.9, { track: 0.06 })
    const die = { x: T.x, y: r.top, z: lidZ - lidD * 0.27, w: 11 * 0.86, d: lidD * 0.4, i: DIE.alloc() }
    die.led = led(new THREE.Matrix4().compose(V(T.x + die.w / 2 - 0.5, r.top + 0.25, die.z + die.d / 2 + 0.03), new THREE.Quaternion(), V(0.5, 0.22, 0.06)))
    return { ...T, ...r, die, slots: r.leds.map((m) => led(m)) }
  })

  // ================================================================ the DMA engines (the plan's cranes)
  const engines = [
    { x: -164, z: 115.2, pick: V(-164, Q, 108.6), drop: ports[0], ph: 0.0, n: 1 },
    { x: -138, z: 115.2, pick: V(-138, Q, 108.6), drop: ports[1], ph: 0.47, n: 2 },
  ]
  for (const E of engines) {
    // a black anti-static tray for its pallet of blocks, its name on the quay
    b.blk('plastic', E.pick.x, Q, E.pick.z, 4.4, 0.35, 3.4)
    b.blk('dark', E.pick.x, Q + 0.35, E.pick.z, 3.9, 0.02, 2.9)
    silk(`DMA ${E.n}`, E.x + 3.6, E.z + 4.6, 1.0, { track: 0.1 })
    for (const a of [0.9, -0.9, Math.PI - 0.9, Math.PI + 0.9]) b.addM('gold', new THREE.RingGeometry(0.25, 0.85, 14), mat(E.x + Math.cos(a) * 8.0, Q + 0.035, E.z - Math.sin(a) * 8.0, 0, -Math.PI / 2))
  }

  // ================================================================ the IRQ bells
  // nvme0's own buzzer stands low on the card's stern beside its gauge, where
  // the sea-level creep sees it ring; eth0's on its header-pin tower on the quay
  const bells = [['nvme0', card.x1 - 1.5, card.z1 - 1.5, 'IRQ 33', 'nvme0', card.top, 3.2], ['nic', 160, 116, 'IRQ 24', 'eth0', Q, 8.2]].map(([key, x, z, irq, dev, y0, h]) => {
    const t = P.buzzerTower(b, K, { x, z, h, y0 })
    kLaser(irq, x, t.y + 0.02, z + 1.52, 0.3, { fg: '#cfd2d6' })
    if (y0 === Q) kSilk(`${irq}  ·  ${dev}`, x, Q + 0.02, z + 3.4, 0.8, { track: 0.06 })
    else kLaser(`${irq}  ·  ${dev}`, x, y0 + h - 0.25, z + 1.72, 0.32, { face: 'wall', fg: '#cfd2d6' })
    const bell = paper.bell(key)
    return { key, x, z, y: t.y, y0, low: y0 !== Q, bell, slot: BUZZ.alloc(), lamp: led(new THREE.Matrix4().compose(V(x + 1.45, t.y - 0.2, z + 1.45), new THREE.Quaternion(), V(0.4, 0.3, 0.4))), rings: [RING.alloc(), RING.alloc()], bands: [BAND.alloc(), BAND.alloc(), BAND.alloc()] }
  })

  // ================================================================ the Interrupt Exchange and the IRQ mast
  const ex = P.riserCard(b, K, { x: 0, z: 100, w: 24, h: 7.0 })
  kSilk('INTERRUPT EXCHANGE', 2.4, ex.y0 + 6.2, ex.fz + 0.03, 0.9, { face: 'wall', track: 0.1 })
  kSilk('IOAPIC  ·  devices raise a line, the kernel answers', 2.4, ex.y0 + 0.55, ex.fz + 0.03, 0.45, { face: 'wall' })
  kLaser('IOAPIC', -3, ex.y0 + 3.6, ex.fz + 0.72, 0.8, { face: 'wall' })
  kSilk('9   24   33', 7.6, ex.y0 + 1.45, ex.fz + 0.03, 0.5, { face: 'wall', track: 0.1 })
  const exLamps = ex.lamps.map((m) => led(m))
  const mast = P.wireMast(b, K, { x: 18, z: 113.5, H: 17 })
  const mastLed = led(new THREE.Matrix4().compose(V(18, mast.top + 0.8, 113.5), new THREE.Quaternion(), V(0.4, 0.4, 0.4)))
  kSilk('IRQ MAST', 18, Q + 0.02, 117.4, 1.0, { track: 0.1 })
  const sema = plan.find('harbour:semaphore')
  const flagSlots = [FLAG.alloc(), FLAG.alloc(), FLAG.alloc()]

  // ================================================================ the Device Registry and its uevent board
  {
    const x = 52
    const z = 104
    // a DIP-28 EEPROM in a turned-pin socket
    b.blk('plastic', x, Q, z, 17, 1.4, 7.6)
    b.addM('epoxy', G.rbox(15.6, 2.2, 5.6, 0.25), mat(x, Q + 1.4 + 1.1, z))
    for (let i = 0; i < 14; i++) for (const s2 of [-1, 1]) b.box('tin', x - 7.15 + i * 1.1, Q + 1.4, z + s2 * 3.1, 0.34, 1.4, 0.34)
    b.addM('epoxyMid', G.cyl(16), mat(x - 6.6, Q + 3.52, z, 0, 0, 0, 0.5, 0.04, 0.5))
    kLaser('DEVICE REGISTRY', x + 0.6, Q + 3.52, z - 0.8, 1.0)
    kLaser('sysfs  ·  /sys/devices', x + 0.6, Q + 3.52, z + 1.0, 0.7)
    P.lcdBoard(b, K, { x: 39.5, z: 111, rows: ['UEVENT  add nvme0', 'eth0 usb1 snd0 +'] })
  }

  // ================================================================ module quay: four modules on the quay
  {
    const mods = ['ext4.ko', 'nvme.ko', 'e1000e.ko', 'snd-hda.ko']
    mods.forEach((m, i) => {
      const x = 86 + i * 4.2
      const h = 0.9 + (i % 2) * 0.3
      b.addM('epoxy', G.rbox(3.2, h, 7.4, 0.14), mat(x, Q + 0.3 + h / 2, 108))
      for (let j = 0; j < 7; j++) for (const s2 of [-1, 1]) b.box('tin', x + s2 * 1.75, Q + 0.3, 104.9 + j * 1.03, 0.5, 0.18, 0.3)
      kLaser(m, x, Q + 0.31 + h, 108, 0.62, { ry: Math.PI / 2 })
    })
    silk('MODULE QUAY  ·  insmod  ·  modprobe', 92, 113.6, 0.95, { track: 0.06 })
  }

  // ================================================================ eth0: the jack, the PHY, the patch lead
  const jack = P.rj45(b, K, { x: 152, z1: ZW - 0.2 })
  kLaser('eth0', jack.label[0], jack.label[1], jack.label[2], 1.0, { face: 'wall', fg: P.INK, weight: 800, px: 110 })
  kSilk('J1  eth0', 152, Q + 0.02, 101.6, 1.2, { track: 0.1 })
  const jackLink = led(jack.leds[0])
  const jackAct = led(jack.leds[1])
  {
    // the PHY (a QFN under its own little heat spreader) and the magnetics
    b.addM('epoxy', G.rbox(8.4, 1.1, 8.4, 0.12), mat(132, Q + 0.55, 99))
    b.addM('alu', G.rbox(5.2, 0.3, 5.2, 0.1), mat(132, Q + 1.25, 99))
    for (let i = 0; i < 10; i++) for (const s2 of [-1, 1]) {
      b.box('tin', 128.2 + i * 0.85, Q + 0.05, 99 + s2 * 4.35, 0.35, 0.1, 0.5)
      b.box('tin', 132 + s2 * 4.35, Q + 0.05, 95.2 + i * 0.85, 0.5, 0.1, 0.35)
    }
    kLaser('e1000e  PHY', 132, Q + 1.42, 99, 0.9)
    b.addM('ferrite', G.rbox(6, 4.4, 5.2, 0.3), mat(142.5, Q + 2.2, 99))
    for (let i = 0; i < 6; i++) for (const s2 of [-1, 1]) b.box('tin', 140.2 + i * 0.92, Q + 0.4, 99 + s2 * 2.75, 0.3, 0.8, 0.4)
    kLaser('H5007  magnetics', 142.5, Q + 4.42, 99, 0.62)
    silk('NIC PIER  ·  e1000e  ·  iwlwifi  ·  packets outward', 140, 90.9, 1.0, { track: 0.06 })
  }
  // the patch lead: out of the jack, down onto the mat and away to the south-east
  const lead = new THREE.CatmullRomCurve3([jack.boot, V(152, Q + 3.7, 136.5), V(152.6, 1.5, 140.5), V(155, 0.85, 146), V(160, 0.85, 155), at('ship.eth0').setY(0.85), V(176, 0.85, 190), V(196, 0.85, 236), V(240, 0.85, 330)], false, 'centripetal')
  b.addM('cable', new THREE.TubeGeometry(lead, 160, 1.4, 14, false), new THREE.Matrix4())
  {
    // the ferrite clamp on the lead: the eth0 tug, at its plan mark
    const e = at('ship.eth0')
    const u = nearestU(lead, e)
    const p = lead.getPointAt(u)
    const tng = lead.getTangentAt(u)
    const ry = Math.atan2(-tng.z, tng.x)
    b.addM('ferrite', G.rbox(7.2, 4.4, 4.8, 0.5), mat(p.x, 2.2, p.z, ry))
    b.addM('plastic', G.rbox(7.6, 0.9, 5.2, 0.3), mat(p.x, 4.45, p.z, ry))
    b.box('plastic', p.x, 2.2, p.z, 0.5, 4.6, 5.4, ry)
  }
  // a vine wound round the lead where it leaves the jack (enamelled copper, creeping)
  {
    const pts = []
    const u0 = 0.06
    const u1 = 0.2
    const n = 70
    const T = new THREE.Vector3()
    const N = new THREE.Vector3()
    const B2 = new THREE.Vector3()
    for (let i = 0; i <= n; i++) {
      const u = lerp(u0, u1, i / n)
      const p = lead.getPointAt(u)
      lead.getTangentAt(u, T)
      N.set(0, 1, 0).cross(T).normalize()
      B2.crossVectors(T, N).normalize()
      const a = i * 0.55
      pts.push(p.clone().addScaledVector(N, Math.cos(a) * 1.55).addScaledVector(B2, Math.sin(a) * 1.55))
    }
    life.vine(pts, { r: 0.14, f0: 0.15, rate: 0.0016 })
  }

  // ================================================================ the fleet
  const usb = P.usbStick(b, K, { x: at('ship.usb1').x, ZW })
  kLaser('usb1  ·  16G', usb.label[0], usb.label[1], usb.label[2], 0.9, { ry: Math.PI / 2, fg: '#8e939b' })
  const usbLed = led(usb.led)
  const snd = P.speaker(b, K, { x: at('ship.snd0').x, z: at('ship.snd0').z + 3.2, ZW })
  kSilk('snd0', snd.cone[0], Q + 0.02, ZW - 4.6, 1.0)
  const CONE = pool('cone', mergeAll(snd.coneGeo.map((q) => q.toNonIndexed())), M.dark, 1, { shadow: false })
  const coneSlot = CONE.alloc()
  for (const [k, w] of snd.wires.entries()) {
    const c = new THREE.CatmullRomCurve3([w, V(w.x, 1.4, ZW + 1.2), V(w.x + (k ? 0.8 : -0.8), 0.25, ZW + 3.0), V(snd.cone[0] + (k ? 1.2 : -1.2), 0.25, snd.cone[2] - 3.6), V(snd.cone[0] + (k ? 0.5 : -0.5), 1.0, snd.cone[2] - 1.2)])
    b.addM(k ? 'cream' : 'plastic', new THREE.TubeGeometry(c, 30, 0.14, 6, false), new THREE.Matrix4())
  }
  const inp = P.keyBoard(b, K, { x: at('ship.input0').x, z: at('ship.input0').z + 1.0 })
  kSilk('input0', at('ship.input0').x - 1.6, 1.11, at('ship.input0').z + 3.2, 0.7)
  const keySlots = inp.caps.map(() => KEY.alloc())
  const inpLed = led(inp.led)
  for (let k = 0; k < 4; k++) {
    const x0 = at('ship.input0').x - 2 + k
    const c = new THREE.CatmullRomCurve3([V(x0, 2.0, at('ship.input0').z - 1.3), V(x0, 2.4, ZW + 0.6), V(x0 - 2 + k * 0.4, Q + 0.4, ZW - 1.0), V(x0 - 2 + k * 0.4, Q + 0.12, ZW - 3.2)])
    b.addM(k % 2 ? 'cream' : 'plastic', new THREE.TubeGeometry(c, 24, 0.12, 5, false), new THREE.Matrix4())
  }
  const sw = at('swap.barge')
  const sd = P.sdCard(b, K, { x0: sw.x - 11, x1: sw.x + 11, zc: sw.z + 0.5 })
  kLaser('SWAP  ·  8G', sw.x + 2.2, sd.top + 0.02, sw.z + 3.6, 1.2, { fg: P.INK, weight: 800 })
  silk('PAGES  ·  TO SWAP', -112, 116.4, 0.9, { track: 0.08 })
  // swapped-out pages stacked on the card (cream, a little askew)
  for (let k = 0; k < 4; k++) {
    const px = sw.x - 4 + k * 4.4
    const n = 3 + Math.floor(hash(k * 3.7) * 4)
    for (let j = 0; j < n; j++) b.box('cream', px + (hash(k + j * 1.3) - 0.5) * 0.3, sd.top + 0.08 + j * 0.16, sw.z - 1.4, 3.0, 0.12, 2.2, (hash(k * 2 + j) - 0.5) * 0.18)
  }
  const sdLed = led(sd.led)
  // (the modprobe barge has no anchor of its own: its plan group's mooring)
  const mp = plan.find('ship:modprobe')?.position.clone() ?? V(113, 0, 127.5)
  const bo = P.breakout(b, K, { x: mp.x, z: mp.z + 1.0 })
  kLaser('modprobe', bo.chip[0], bo.chip[1], bo.chip[2], 0.62)
  {
    // the dupont leads to a header on the quay
    b.blk('plastic', mp.x - 5.5, Q, ZW - 4.4, 1.0, 1.0, 3.6)
    const cols = ['plastic', 'cream', 'brass']
    bo.pins.forEach((p, k) => {
      const h = V(mp.x - 5.5, Q + 1.2, ZW - 5.6 + k * 1.2)
      const c = new THREE.CatmullRomCurve3([p, p.clone().add(V(-1.2, 2.6, -0.5)), V(lerp(p.x, h.x, 0.5) - 1, 5.2 - k * 0.4, lerp(p.z, h.z, 0.5)), h.clone().add(V(0, 1.6, 0)), h])
      b.addM(cols[k], new THREE.TubeGeometry(c, 36, 0.16, 6, false), new THREE.Matrix4())
    })
  }
  const wl = at('ship.wlan0')
  const wifi = P.wifiCard(b, K, { x: wl.x, z0: wl.z - 8, z1: wl.z + 7 })
  kLaser('wlan0', wl.x - 0.4, wifi.y + 1.72, wl.z - 1.7, 0.9, { fg: '#6e7277' })
  for (const [a, c2] of wifi.ant) {
    const c = new THREE.CatmullRomCurve3([a, a.clone().add(V(0, 1.2, 0.4)), V((a.x + c2.x) / 2, 2.4, (a.z + c2.z) / 2 + 0.8), c2])
    b.addM('plastic', new THREE.TubeGeometry(c, 24, 0.14, 6, false), new THREE.Matrix4())
  }
  {
    // its flex to the quay
    const c = new THREE.CatmullRomCurve3([V(wl.x, Q + 0.07, ZW - 3.4), V(wl.x, Q + 0.07, ZW - 0.4), V(wl.x, 1.4, ZW + 2.0), V(wl.x, 2.6, wl.z - 9.6)], false, 'centripetal')
    b.addM('kapton', P.ribbonGeo(c, 3.0, V(1, 0, 0), 24, 0.1), new THREE.Matrix4())
  }
  const wifiLed = led(wifi.led)

  // ================================================================ the boot lighthouse
  const lh = at('boot.lighthouse')
  const lt = P.lighthouse(b, K, { x: lh.x, z: lh.z })
  kLaser('W25Q128  BOOT', lt.flash[0], lt.flash[1], lt.flash[2], 0.42, { ry: Math.PI / 2 })
  kLaser('CR2032  3V', lt.cell[0], lt.cell[1], lt.cell[2] + 1.4, 0.8, { fg: '#6a6e74' })
  kSilk('BOOT LIGHT  ·  firmware  ·  the first light', lh.x + 0.4, lt.top + 0.02, lh.z + 6.6, 0.62, { track: 0.05 })
  const bootLed = led(new THREE.Matrix4().compose(V(lt.flash[0] - 1.0, lt.flash[1] - 0.4, lt.flash[2] + 2.3), new THREE.Quaternion(), V(0.5, 0.3, 0.5)))

  // ================================================================ life on the quay
  // LED lamps on the plan's quay-lamp marks (the same placement rule as the plan)
  const keep = [[-164, 116.6, 3], [-136, 116.6, 3], [-112, 113.5, 3], [18, 113.5, 3], [39.5, 111, 3], [106, 120.2, 3], [152, 121, 6], [160, 116, 3]]
  const lamps = []
  for (let x0 = -200; x0 <= 200; x0 += 22) {
    let x = x0
    for (const [ox, oz, r] of keep) if (Math.abs(x - ox) < r + 1 && Math.abs(ZW - 2.2 - oz) < r + 4) x = ox + (x >= ox ? r + 1.5 : -r - 1.5)
    if (x > 146 && x < 158) continue
    const z = ZW - 2.2
    const h = 5.6
    for (const dx of [-0.16, 0.16]) {
      b.addM('stalk', G.box, rodM(new THREE.Matrix4(), V(x + dx, Q, z), V(x + dx * 0.6, Q + h * 0.45, z + 0.1), 0.07))
      b.addM('stalk', G.box, rodM(new THREE.Matrix4(), V(x + dx * 0.6, Q + h * 0.45, z + 0.1), V(x + dx * 0.5 + 0.3, Q + h, z + 0.45), 0.07))
      b.addM('gold', G.cyl(10), mat(x + dx, Q + 0.03, z, 0, 0, 0, 0.32, 0.06, 0.32))
      b.addM('solder', P.BEAD, mat(x + dx, Q + 0.08, z, 0, 0, 0, 0.13, 0.09, 0.13))
    }
    lamps.push({ x: x + 0.3, y: Q + h, z: z + 0.45, i: life.pools.led.alloc(), h: life.pools.halo.alloc(), ph: hash(x * 0.37) * 6.28 })
  }
  // blossom beds along the quay: each district's own owner
  life.bed({ x0: -120, x1: -111, z0: 118.6, z1: 120.8, y: Q, n: 5, owner: 'kernel', hmin: 1.2, hmax: 2.4 })
  life.bed({ x0: -86, x1: -72, z0: 117.5, z1: 120.8, y: Q, n: 6, owner: 'bash', hmin: 1.3, hmax: 2.8 })
  life.bed({ x0: -12, x1: 12, z0: 103.0, z1: 106.0, y: Q, n: 8, owner: 'kernel', hmin: 1.2, hmax: 3.0 })
  life.bed({ x0: 124, x1: 142, z0: 116, z1: 120.6, y: Q, n: 7, owner: 'eth0', hmin: 1.4, hmax: 3.2, hues: [1, 2] })
  life.bed({ x0: 62, x1: 80, z0: 116, z1: 120.6, y: Q, n: 5, owner: 'sshd', hmin: 1.2, hmax: 2.6 })
  // the hero coral head on the mid quay, and a capacitor grove by the module quay
  const coralAt = [-40, 108.5]
  const coralTips = P.coralHead(b, K, { x: coralAt[0], y: Q, z: coralAt[1], h: 9.5, seed: 5 })
  const coral = coralTips.filter((_, i) => i % 2 === 0).slice(0, 18).map((p, k) => ({ p, i: life.pools.led.alloc(), hue: [0, 1, 3, 4][k % 4], seed: k * 7.1 + 3 }))
  for (const [k, p] of coralTips.entries()) if (k % 2 === 1 && k % 3 === 0) b.addM('epoxy', G.rbox(0.8, 0.4, 0.6, 0.08), mat(p.x, p.y + 0.2, p.z, hash(k) * 3))
  life.grove({ x0: 64, x1: 82, z0: 93, z1: 102, y: Q, n: 9, seed: 707, hmax: 7, rmax: 1.8 })
  // the mid quay's I/O edge: protection parts on every line (static, pooled by material)
  {
    const clear = [[0, 100, 14, 3], [0, 104.5, 13, 2.5], [18, 113.5, 3, 3], [39.5, 111, 6, 2], [52, 104, 10, 5], [coralAt[0], coralAt[1], 6, 6], [-36, 95.4, 14, 1.5], [-14, 96, 2, 6], [30, 104, 1.5, 14], [-30, 104, 1.5, 14], [-60, 104, 1.5, 14]]
    const skip = (x, z, r) => clear.some(([cx, cz, hw, hd]) => Math.abs(x - cx) < hw + r && Math.abs(z - cz) < hd + r)
    P.ioEdge(b, K, { x0: -58, x1: 58, skip, seed: 11 })
  }
  // herds: one grazes the bench along nvme0's sea side (in the sea-level creep:
  // it goes idle as the disk fills), one stalls on the quay by the disk, one on the east quay
  life.herd({ cx: -142, cz: 139.7, ax: 6.5, az: 1.3, y: 0, n: 6, dir: 1, seed: 53 })
  life.herd({ cx: -100, cz: 108.5, ax: 9, az: 2.2, y: Q, n: 7, dir: 1, seed: 31 })
  life.herd({ cx: 74, cz: 110.5, ax: 9, az: 2.0, y: Q, n: 6, dir: -1, seed: 37 })
  // porters carrying blocks down to the DMA pallets: they queue while the disk is full
  const toPallet2 = [[-40, 117.4], [-100, 117.4], [-122, 113.6], [-133.5, 110.2]]
  const toPallet1 = [[-62, 118.9], [-112, 118.9], [-128, 114.8], [-150, 111.4], [-160.5, 109.4]]
  life.column({ pts: toPallet2, y: Q, n: 12, v: 2.2, uq: 0.55, jam: 'storage', load: () => ({ kind: 'chip' }) })
  life.column({ pts: toPallet1, y: Q, n: 12, v: 2.0, uq: 0.6, jam: 'storage', load: () => ({ kind: 'chip' }) })
  // a third column on the bench, out from under the swap card and along nvme0's
  // sea side to its submission queue (SQ0) at the stern: the midground porter line.
  // It packs up behind the doorbell while the disk is full.
  const sq = { x: -120.0, z: 137.2 }
  const sqRoute = [[-98, 127.5], [-101.5, 137.8], [-117.8, 137.6]]
  life.column({ pts: sqRoute, y: 0, n: 8, v: 1.9, uq: 0.45, jam: (t, sys) => life.stall(ship.x, ship.z, t, sys), load: () => ({ kind: 'chip' }) })
  {
    // SQ0: a small SOIC on a gold landing pad, its doorbell LED on top
    b.addM('gold', G.cyl(24), mat(sq.x - 0.6, 0.02, sq.z + 0.4, 0, 0, 0, 2.4, 0.04, 2.4))
    b.addM('epoxy', G.rbox(2.4, 0.8, 1.8, 0.1), mat(sq.x, 0.42, sq.z))
    for (let i = 0; i < 4; i++) for (const s2 of [-1, 1]) b.box('tin', sq.x - 0.9 + i * 0.6, 0.1, sq.z + s2 * 1.0, 0.2, 0.18, 0.4)
    kLaser('SQ0', sq.x - 0.3, 0.83, sq.z, 0.45)
  }
  const sqLed = led(new THREE.Matrix4().compose(V(sq.x + 0.8, 0.86, sq.z), new THREE.Quaternion(), V(0.36, 0.12, 0.36)))
  // bounced writes walk home along the quay with a deep red reject slip (ENOSPC), while the disk is full
  const bounce = { pts: [[-131, 108.0], [-120, 111.6], [-98, 115.6], [-44, 115.6]], n: 5, v: 1.8 }
  bounce.len = polyLen(bounce.pts)

  // the stern colony: LED blossoms on tall wire stalks rising from the barnacle
  // bed at the standoff's foot, above the fins (the sea-level creep's skyline)
  life.blossom({ x: -123.0, y: 0, z: 128.0, h: 9.6, hue: 0, owner: 'init', seed: 901, s: 1.15 })
  life.blossom({ x: -121.7, y: 0, z: 130.6, h: 8.0, hue: 3, owner: 'kernel', seed: 907, s: 1.05 })
  life.blossom({ x: -122.3, y: 0, z: 125.7, h: 10.8, hue: 4, owner: 'init', seed: 911, s: 1.2 })
  life.blossom({ x: -120.8, y: 0, z: 127.2, h: 6.6, hue: 1, owner: 'kernel', seed: 913, s: 0.95 })
  // an enamelled vine climbing the stern standoff, over the screw head and up the gauge's flank
  {
    const sx = card.x1
    const sz = ship.z
    const pts = []
    for (let i = 0; i <= 18; i++) {
      const a = 1.4 + (i / 18) * Math.PI * 3
      pts.push(V(sx + Math.cos(a) * 1.22, 0.08 + (i / 18) * 1.8, sz - Math.sin(a) * 1.22))
    }
    // ...then out of the notch, over the screw head and up the buzzer's sea-east post
    const B0 = bells[0]
    const px = B0.x + 1.1
    const pz = B0.z + 1.1
    pts.push(V(sx + 1.55, 2.2, sz + 0.6), V(sx + 1.95, 3.15, sz + 1.1), V(sx + 1.0, 3.62, sz + 1.7), V(sx + 0.1, 3.02, sz + 3.2), V(px + 0.25, 3.0, pz - 0.2), V(px + 0.22, 4.3, pz + 0.18), V(px + 0.2, 5.4, pz + 0.22), V(px + 0.05, B0.y + 0.05, pz + 0.15), V(px - 0.9, B0.y + 0.08, pz - 0.5))
    life.vine(pts, { r: 0.1, f0: 0.5, rate: 0.005, store: true, x: sx, z: sz, beads: false })
  }
  // a fin tender: a machine that walks the heat sink's ridge and works the fins
  const tender = { x0: card.hs.x0 + 2.2, x1: card.hs.x1 - 3.2, z: card.hs.z1 - 1.0, rest: card.hs.x0 + 6 }
  // insmod as accretion: builders stacking module packages on the module quay as modprobe loads them
  const modSite = life.site({ x: 110, y: Q, z: 100.5, mods: life.stack(4242, 14, { w0: 2.4, w1: 3.4, h0: 0.55, h1: 0.85, jitter: 0.5, kinds: ['body', 'body', 'ceramic'], shelf: 0.2, taper: 0.015 }), level: (t) => {
    const u = t / 46
    return Math.min(14, 2 + Math.floor(u) + smooth(0, 0.22, frac(u)))
  }, builders: 2, fw: 3.6 })
  silk('insmod  ·  modules load here', 110, 106.2, 0.8, { track: 0.06 })
  // a hotplug: the device registry buds a new node that walks off to its port (udev)
  life.nursery({ x: 46.5, y: Q, z: 112.6, ry: 0.3, period: 12, ph: 0.35, path: [[46.6, 111.0], [51, 114.6], [58.5, 116.6], [64, 116.8]] })

  // barnacles: 0201s colonising the top surfaces (the card's rim, the quay lip)
  // and the bench round the socket, the stern standoff and the card's foot. Each
  // colony starts from a founder and fills its pad grid outward, one part at a
  // time on the growth clock, every part on the same axis and pitch.
  const barn = []
  {
    const colony = ({ x, y, z, n, ry = 0, t0, dt = 2.6, seed, ok = () => true }) => {
      const px = ry ? 0.46 : 0.66
      const pz = ry ? 0.66 : 0.46
      const cells = []
      const R = Math.ceil(Math.sqrt(n) * 1.4)
      for (let i = -R; i <= R; i++)
        for (let j = -R; j <= R; j++) {
          const cx = x + i * px
          const cz = z + j * pz
          if (!ok(cx, cz)) continue
          cells.push({ cx, cz, d: Math.hypot(i * px, j * pz) + hash(seed + i * 3.7 + j * 9.1) * 0.9 })
        }
      cells.sort((a2, c2) => a2.d - c2.d)
      cells.slice(0, n).forEach((c, k) => {
        if (barn.length >= 520) return
        barn.push({ x: c.cx, y, z: c.cz, ry, s: 0.64 + hash(seed + k * 1.31) * 0.1, c: Math.floor(hash(seed + k * 2.77) * 4), tb: t0 + k * dt, i: barn.length })
      })
    }
    const onCard = (x, z) => x > card.x1 - 44 && x < card.x1 - 2.5 && z > card.z1 - 1.9 && z < card.z1 - 0.25 && !(x > card.g.x - 2.6 && x < card.g.x + 2.6)
    const onMat = (x, z) => !(x > card.x1 - 49 && x < card.x1 + 0.3 && z > card.z0 - 1.2 && z < card.z1 + 0.25) && !(Math.abs(x - sq.x) < 2 && Math.abs(z - sq.z) < 1.6) && !(Math.abs(x - bells[0].x) < 2 && Math.abs(z - bells[0].z) < 2)
    const onLip = (x, z) => z > ZW - 1.5 && z < ZW - 0.2 && Math.abs((((x + 206) % 12) + 12) % 12 - 6) < 4.6
    // the card's sea rim (seen in the wides)
    colony({ x: card.x1 - 8, y: card.top, z: card.z1 - 0.8, n: 26, t0: -160, seed: 11, ok: onCard })
    colony({ x: card.x1 - 30, y: card.top, z: card.z1 - 0.9, n: 22, t0: -60, seed: 23, ok: onCard })
    // the stern colony on the bench, round the standoff's foot (the blossoms rise from it)
    colony({ x: card.x1 + 2.4, y: 0, z: ship.z - 0.5, n: 60, t0: -260, dt: 2.2, seed: 31, ok: onMat })
    // round the socket's foot
    colony({ x: card.x1 - 49.5, y: 0, z: card.z1 + 1.6, n: 36, ry: Math.PI / 2, t0: -120, seed: 41, ok: onMat })
    // along the card's sea foot, where the bench herd grazes
    colony({ x: card.x1 - 12, y: 0, z: card.z1 + 1.2, n: 34, t0: -200, seed: 53, ok: onMat })
    colony({ x: card.x1 - 27, y: 0, z: card.z1 + 1.2, n: 30, t0: -80, seed: 59, ok: onMat })
    // the quay lip by the disk's moorings, thinning east
    for (let c = 0; c < 8; c++) colony({ x: ship.x - 16 + c * 11 + hash(c * 3.7) * 4, y: Q, z: ZW - 0.85, n: 26 - c * 2, t0: -220 + c * 40, seed: 70 + c * 7, ok: onLip })
  }
  for (const B of barn) {
    B.i = BARN.alloc()
    B.ic = BCAP.alloc()
  }
  // 0201s: black thick-film resistors, tan MLCCs, grey MLCCs, brown tantalum
  const BARN_COL = [lin(0.03, 0.03, 0.035), lin(0.42, 0.33, 0.21), lin(0.3, 0.3, 0.29), lin(0.2, 0.11, 0.04)]

  // ================================================================ the dynamic pass
  const A3 = new THREE.Vector3()
  const lp = life.pools

  // the disk's fill (the df truth, so it reads with the dialogue): 90 % at the
  // top of the film, 100 % from the failed save, 68 % the moment the space is
  // freed (sys.freed). Only the growth flush (barnacles, DMA, porters) rides
  // the free-wave out from the deleted house.
  const fillAt = (t, sys) => lerp(lerp(0.9, 1.0, sys.pressure), 0.68, sys.freed)
  const enospc = (t, sys) => sys.pressure > 0.97 && sys.freed < 0.5
  const dfState = (sys) => (sys.freed >= 0.5 ? 4 : sys.pressure > 0.97 ? 3 : sys.pressure > 0.7 ? 2 : sys.pressure > 0.35 ? 1 : 0)

  life.onDraw((t, sys) => {
    for (const p of pools) p.begin()
    // (sys.activity is NaN while city.js liftTraffic reads lift top/bottom as numbers: see the notes)
    const activity = Number.isFinite(sys.activity) ? sys.activity : 0.7
    const near = life.vis(ship.x, 5, ship.z, 34)
    const st = life.stall(ship.x, ship.z, t, sys, Q)
    const full = enospc(t, sys)
    const alarm = sys.alarm

    // ---- the fill gauge and the ACT LED
    const u = fillAt(t, sys)
    const lit = Math.floor(u * 10 + 1e-6)
    // the part-filled segment blinks: the last free blocks being written
    const part = u * 10 - lit
    for (let k = 0; k < 10; k++) {
      if (k < lit || (k === lit && part > 0.04 && frac(t * 0.9) < 0.35 + 0.5 * part)) {
        if (k === 9 && full) col.copy(RED.led).multiplyScalar(0.55 + 0.45 * (frac(t * 0.8) < 0.6 ? 1 : 0.25))
        else if (k >= 8) col.copy(AMBER).multiplyScalar(0.8)
        else col.setRGB(1.15, 0.42, 0.05)
      } else col.copy(GREY)
      if (alarm > 0.05 && k === 9) col.copy(RED.led)
      put(HL, gaugeLeds[k], col)
    }
    {
      const sI = dfState(sys)
      readout.forEach((ms, k) => {
        for (const m of ms) m.visible = k === sI
      })
    }
    // ACT: writes flicker; full, each try is one short blink then nothing
    {
      const f = hash(Math.floor(t * 11) * 1.7 + 3)
      const on = full ? frac(t / 1.6) < 0.06 : f > 0.45
      put(HL, actLed, on ? col.copy(GREEN) : col.copy(GREY))
    }
    // ---- partition die LEDs: blocks in use
    for (const T of towers) {
      const fu = T.root ? fillAt(t, sys) : T.whole ? 0.5 + 0.48 * fillAt(t, sys) : T.use()
      const nOn = Math.round(fu * T.slots.length)
      T.slots.forEach((i, k) => {
        if (k < nOn) col.copy(AMBER_DIM).multiplyScalar(1.3 + 0.25 * Math.sin(t * 1.7 + k * 0.9))
        else col.copy(GREY)
        if (T.root && full && k === T.slots.length - 1) col.copy(RED.led).multiplyScalar(0.6)
        put(HL, i, col)
      })
    }
    // ---- the heat-sink fins breathe (a wave along the plates); they pant under pressure
    // (two constant-rate oscillators, the state only mixes their amplitudes)
    if (near) {
      for (const F of fins) {
        const slow = Math.sin(t * 0.5 * 2 * Math.PI - F.k * 0.42)
        const pant = Math.sin(t * 1.7 * 2 * Math.PI - F.k * 0.9)
        const br = (1 - st) * 0.13 * slow + st * 0.18 * pant
        const h = F.h * (1 + br)
        compose(L, F.x, card.hs.y, F.z, 0, 0, 0, 0.3 * (1 + 0.5 * br), h, F.w)
        FIN.put(F.i, L)
        compose(L, F.x, card.hs.y + h, F.z, 0, 0, 0, 0.36 * (1 + 0.5 * br), 0.07, F.w + 0.04)
        FINTOP.put(F.it, L)
      }
    }
    // ---- barnacles: colonies accrete on the growth clock (stalled by the full disk, repaid after)
    for (const B of barn) {
      if (!life.vis(B.x, B.y, B.z, 1.2)) continue
      const gt = life.growTime(B.x, B.z, t, sys, B.y)
      const g = smooth(B.tb, B.tb + 4, gt)
      if (g <= 0.02) continue
      // a new part rises out of its pads, then sits down flat
      const s2 = B.s * (0.6 + 0.4 * g)
      compose(L, B.x, B.y - 0.3 * s2 * (1 - g), B.z, B.ry, 0, 0, 0.5 * s2, 0.28 * s2, 0.3 * s2)
      BARN.put(B.i, L, null, BARN_COL[B.c])
      BCAP.put(B.ic, L)
    }

    // ---- the DMA engines
    for (const E of engines) dma(E, t, sys)

    // ---- write packets up the PCIe flex; full, they flash red at the socket and fall onto the mat
    if (life.vis(ship.x - 24, 2, 117, 10)) {
      const N = 9
      for (let k = 0; k < N; k++) {
        const ph = frac(t * 0.42 + k / N + hash(k * 3.3) * 0.03)
        const enter = 0.86
        if (!full || ph < enter) {
          const p = flexCurve.getPointAt(Math.min(ph / enter, 1) * 0.985, A3)
          compose(L, p.x + (k % 2 ? 0.47 : -0.47) * (k % 4 < 2 ? 1 : 3), p.y + 0.16, p.z, 0, 0, 0, 0.36, 0.16, 0.9)
          lp.eye.push(L, null, col.copy(WARM).multiplyScalar(0.9 + 0.5 * activity))
        } else {
          const f = (ph - enter) / (1 - enter)
          const p = flexCurve.getPointAt(0.985, A3)
          const y = p.y + 0.14 - 4.3 * f * f
          if (y < 0.12) continue
          compose(L, p.x + (k % 2 ? 0.47 : -0.47) * (k % 4 < 2 ? 1 : 3), y, p.z + 1.2 * f, f * 3, f * 4, 0, 0.38, 0.16, 0.9)
          lp.eye.push(L, null, col.copy(RED.led).multiplyScalar(f < 0.12 ? 1.4 : 0.9 * (1 - f) + 0.1))
        }
      }
    }

    // ---- the bells: the plan's ring (the director sets it), a shake, a lamp, sound rings over the quay
    for (const B of bells) {
      const r = clamp01(B.bell.ring || 0)
      const on = r > 0 && r < 1
      const sh = on ? Math.sin(r * Math.PI * 34) * (1 - r) * 0.09 : 0
      compose(L, B.x, B.y, B.z, r * 0.6, sh, sh * 0.7, 1, 1, 1)
      BUZZ.put(B.slot, L)
      put(HL, B.lamp, on ? col.copy(AMBER).multiplyScalar(1.2 * (1 - r) + 0.3) : col.copy(GREY))
      // ripples over the quay
      for (let j = 0; j < 2; j++) {
        const lag = j * 0.2
        const k2 = (r - lag) / (1 - lag)
        if (!on || k2 <= 0 || k2 >= 1) continue
        const Rr = B.low ? 1.8 + k2 * 7 : 2 + k2 * 22
        compose(L, B.x, (B.low ? 0 : B.y0) + 0.06, B.z, 0, 0, 0, Rr, 1, Rr)
        const a = (1 - k2) * (1 - k2) * 0.5
        RING.put(B.rings[j], L, null, col.setRGB(1.0 * a, 0.62 * a, 0.25 * a))
      }
      // sound: three upright bands leaving the buzzer at its own height, each a beat behind the last
      for (let j = 0; j < 3; j++) {
        const k2 = frac(r * 3.2 - j / 3)
        if (!on || r * 3.2 - j / 3 < 0 || r > 0.94) continue
        const R = 1.4 + k2 * (B.low ? 1.3 : 7)
        compose(L, B.x, B.y + 0.65 - (0.18 + 0.3 * k2), B.z, 0, 0, 0, R, (B.low ? 0.22 : 0.36) + (B.low ? 0.2 : 0.5) * k2, R)
        const a = (1 - k2) * (1 - k2) * (B.low ? 1.1 : 2.2) * (1 - r)
        BAND.put(B.bands[j], L, null, B.low ? col.setRGB(1.0 * a, 0.5 * a, 0.12 * a) : col.setRGB(1.0 * a, 0.66 * a, 0.3 * a))
      }
    }
    // ---- the exchange's IRQ lamps: acpi slow, eth0 with its traffic, nvme0 with the disk and the bell
    {
      const eth = life.activity('eth0', t, sys, 4)
      const nb = clamp01(bells[0].bell.ring || 0)
      const tries = full ? frac(t / 1.6) < 0.08 : hash(Math.floor(t * 6) * 2.3) > 0.6
      const lv = [frac(t * 0.25) < 0.08 ? 1 : 0, eth > 0.8 ? 1 : 0, nb > 0 && nb < 1 ? 1 : tries ? 0.8 : 0]
      exLamps.forEach((i, k) => put(HL, i, lv[k] > 0 ? col.copy(k === 1 ? GREEN : AMBER).multiplyScalar(lv[k]) : col.copy(GREY)))
      put(HL, mastLed, col.copy(WARM).multiplyScalar(0.5 + 0.5 * life.beat(t)))
    }
    // ---- the semaphore flags: the plan's arms, on the wire mast
    if (sema) {
      const A = sema.instanceMatrix.array
      for (let k = 0; k < 3; k++) {
        L.fromArray(A, k * 16)
        FLAG.put(flagSlots[k], L)
      }
    }
    // ---- eth0: link steady, activity with traffic; packets out and in along the lead
    {
      const eth = life.activity('eth0', t, sys, 2)
      put(HL, jackLink, col.copy(GREEN).multiplyScalar(0.9))
      put(HL, jackAct, eth > 0.8 ? col.copy(AMBER) : col.copy(GREY))
      if (life.vis(170, 1, 180, 70)) {
        const N = 16
        for (let k = 0; k < N; k++) {
          const out = k % 2 === 0
          const ph = frac(t * (out ? 0.045 : 0.038) + k / N + hash(k * 1.9) * 0.05)
          const uu = out ? ph : 1 - ph
          if (uu < 0.012 || uu > 0.6) continue
          const p = lead.getPointAt(uu, A3)
          if (!life.vis(p.x, p.y, p.z, 2)) continue
          compose(L, p.x, p.y + 1.32, p.z, 0, 0, 0, 0.5, 0.18, 0.5)
          lp.eye.push(L, null, col.copy(COOL).multiplyScalar(0.5 + 0.6 * eth))
        }
      }
    }
    // ---- the fleet's small lights and moving parts
    put(HL, usbLed, hash(Math.floor(t * 5) * 1.3 + 9) > 0.55 ? col.copy(AMBER).multiplyScalar(0.8) : col.copy(GREY))
    put(HL, sdLed, hash(Math.floor(t * 3) * 2.1 + 5) > 0.7 ? col.copy(GREEN).multiplyScalar(0.7) : col.copy(GREY))
    put(HL, wifiLed, life.activity('eth0', t, sys, 9) > 0.8 ? col.copy(COOL).multiplyScalar(0.8) : col.copy(GREY))
    put(HL, bootLed, col.copy(GREEN).multiplyScalar(0.35 + 0.2 * life.beat(t)))
    {
      // the speaker cone: a slow breath and a tremble, as if something plays
      const a = 0.12 * Math.sin(t * 2.1) + 0.05 * Math.sin(t * 13.7) * (0.5 + 0.5 * Math.sin(t * 0.7))
      compose(L, snd.cone[0], snd.cone[1] + a, snd.cone[2], 0, 0, 0, 1, 0.9 + a, 1)
      CONE.put(coneSlot, L)
    }
    {
      // input0's keys: one goes down now and then (input events)
      const busy = life.activity('bash', t, sys, 1)
      inp.caps.forEach((c, k) => {
        const f = frac(t * (0.55 + 0.17 * k) + hash(k * 4.1))
        const press = hash(Math.floor(t * (0.55 + 0.17 * k) + hash(k * 4.1)) * 3.7 + k) < 0.35 + 0.4 * busy ? smooth(0, 0.06, f) * (1 - smooth(0.12, 0.25, f)) : 0
        compose(L, c[0], c[1] + 0.2 - 0.35 * press, c[2], 0, 0, 0, 2.2, 1.3, 2.2)
        KEY.put(keySlots[k], L)
      })
      put(HL, inpLed, col.copy(GREEN).multiplyScalar(0.25 + 0.5 * busy))
    }
    // ---- the lamps: steady warm LEDs, failing toward grey glass near the full disk
    for (const Lm of lamps) {
      const v = life.vis(Lm.x, Lm.y, Lm.z, 2)
      if (!v) continue
      const s2 = life.stall(Lm.x, Lm.z, t, sys, Q)
      const fl = s2 > 0.2 ? 0.75 + 0.25 * Math.sin(t * 9 + Lm.ph) * Math.sin(t * 2.3 + Lm.ph) : 1
      const k = (1 - 0.8 * s2) * fl
      col.copy(WARM).multiplyScalar(k)
      if (alarm > 0.05) col.lerp(RED.led, alarm)
      compose(L, Lm.x, Lm.y, Lm.z, 0, 0, 0, 0.34, 0.4, 0.34)
      lp.led.put(Lm.i, L, null, col)
      compose(L, Lm.x, Q + 0.05, Lm.z - 0.6, 0, 0, 0, 3.6, 1, 3.6)
      lp.halo.put(Lm.h, L, null, col.multiplyScalar(0.07))
    }
    // ---- the coral head's tip LEDs: kernel rhythm, bursting after the free-wave
    for (const Cn of coral) {
      if (!life.vis(Cn.p.x, Cn.p.y, Cn.p.z, 1)) continue
      const act = life.activity('kernel', t, sys, Cn.seed)
      const open = clamp01((0.3 + 0.7 * act) * (1 - alarm) * (1 - life.stall(Cn.p.x, Cn.p.z, t, sys, Q)))
      const HUE = [lin(1, 0.62, 0.26), lin(0.35, 1, 0.45), lin(0.35, 0.78, 1), lin(1, 0.9, 0.72), lin(1, 0.72, 0.16)][Cn.hue]
      col.copy(HUE).multiplyScalar(0.05 + 1.9 * open * open)
      compose(L, Cn.p.x, Cn.p.y + 0.05, Cn.p.z, 0, 0, 0, 0.17, 0.2, 0.17)
      lp.led.put(Cn.i, L, null, col)
    }
    // ---- the storage docks grow a fresh layer in the flush after the free-wave (blocks to write again)
    for (const T of towers) {
      const D = T.die
      const ta = life.freedAt(T.x, 100, sys)
      const g = smooth(ta + 0.5, ta + 5.5, t)
      if (g > 0.01 && life.vis(D.x, D.y, D.z, 6)) {
        compose(L, D.x, D.y + (1 - smooth(0, 0.8, g)) * 2.4, D.z, 0, 0, 0, D.w * (0.7 + 0.3 * g), 0.5 * (0.7 + 0.3 * g), D.d * (0.7 + 0.3 * g))
        DIE.put(D.i, L)
      }
      put(HL, D.led, g > 0.85 ? col.copy(GREEN).multiplyScalar(0.5 + 0.3 * Math.sin(t * 2.1 + T.x)) : col.copy(GREY))
    }
    // ---- SQ0's doorbell: a blink per command rung healthy; steady amber while the queue is full
    {
      const jq = life.stall(ship.x, ship.z, t, sys)
      const ring = frac(t * 1.15 + 0.3)
      put(HL, sqLed, jq > 0.5 ? col.copy(AMBER).multiplyScalar(0.7) : ring < 0.18 ? col.copy(GREEN).multiplyScalar(1.1) : col.copy(GREY))
    }
    // ---- the fin tender on the heat sink's ridge
    fin(t, sys, st)
    // ---- bounced writes walking home with their deep red slips (ENOSPC)
    if (enospc(t, sys) && sys.pressure > 0.9 && life.vis(-90, 2, 112, 48)) {
      for (let i = 0; i < bounce.n; i++) {
        const u = frac((t * bounce.v) / bounce.len + i / bounce.n + hash(i * 1.37) * 0.02)
        const [x, z, a] = polyAt(bounce.pts, Math.min(u, 0.9999))
        const scl = smooth(0, 0.02, u) * (1 - smooth(0.98, 1, u))
        if (scl < 0.02 || !life.vis(x, Q + 0.6, z, 1.5)) continue
        walker(x, Q, z, -a, { s: 0.85 * scl, phase: ((u * bounce.len) / 0.55) * Math.PI, amp: 1 - alarm * 0.9, eye: alarm > 0.3 ? RED.led : EYE_BUSY })
      }
    }
    // ---- the rest of the indicator LEDs keep their last colour this frame
    for (const p of pools) p.flush()
  })

  // a fixed LED's colour this frame (its matrix is fixed)
  function put(pool, i, c) {
    pool.put(i, ledM[i], null, c)
  }

  // ---- the harbour's own machines, built from the life's parts (the same
  // TO-can dome, wire legs and eye as every grazer, the same DIP porter)
  const Cc = new THREE.Matrix4()
  const Lc = new THREE.Matrix4()
  const _a = new THREE.Vector3()
  const _b = new THREE.Vector3()
  function legs6(Cm, hipR, hipY, sc, phase, amp, fold) {
    for (let k = 0; k < 6; k++) {
      const a = LEGS6[k]
      const ph = phase + (k % 2) * Math.PI
      const sw = amp * 0.32 * Math.sin(ph)
      const lift = amp * 0.3 * Math.max(0, Math.cos(ph)) + fold * 1.1
      compose(Lc, Math.cos(a) * hipR, hipY, -Math.sin(a) * hipR, a + sw * Math.sign(Math.sin(a) || 1), 0, lift, sc, sc, sc)
      lp.legs.push(Lc, Cm)
    }
  }
  // a tender: dome, belly, six legs, one eye and a two-link soldering arm with a hot tip
  function machine(x, y, z, ry, { s = 1, phase = 0, amp = 0, fold = 0, eye = EYE_OK, arm = null }) {
    compose(Cc, x, y + amp * 0.03 * Math.abs(Math.sin(phase)) * s - fold * 0.3 * s, z, ry, 0, 0, s, s, s)
    compose(Lc, 0, 0.46, 0, 0, 0, 0, 0.92, 0.22, 0.78)
    lp.body.push(Lc, Cc)
    compose(Lc, 0, 0.61, 0, 0, 0, 0, 0.53, 0.42, 0.53)
    lp.shell.push(Lc, Cc)
    compose(Lc, 0, 0.585, 0, 0, 0, 0, 0.6, 0.06, 0.6)
    lp.brim.push(Lc, Cc)
    compose(Lc, 0, 1.02, 0, 0, 0, 0, 0.09, 0.05, 0.09)
    lp.brim.push(Lc, Cc)
    for (const sz of [-0.13, 0.13]) {
      compose(Lc, -0.34, 0.86, sz, 0, sz * 1.5, 0.85, 0.03, 0.62, 0.03)
      lp.rod.push(Lc, Cc)
    }
    compose(Lc, 0.54, 0.6, 0, 0, 0, 0, 0.075)
    lp.eye.push(Lc, Cc, eye)
    legs6(Cc, 0.33, 0.44, 0.92, phase, amp, fold)
    if (arm) {
      const { lift, bend, hot } = arm
      _a.set(0.1, 0.95, 0)
      const ex = Math.cos(lift) * 0.85
      const ey = Math.sin(lift) * 0.85
      const E = V(_a.x + ex, _a.y + ey, 0)
      const T = V(_a.x + ex + Math.cos(lift + bend) * 0.75, _a.y + ey + Math.sin(lift + bend) * 0.75, 0)
      lp.rod.push(rodM(Lc, _a, E, 0.07), Cc)
      lp.rod.push(rodM(Lc, E, T, 0.05), Cc)
      compose(Lc, E.x, E.y, E.z, 0, 0, 0, 0.09)
      lp.brim.push(Lc, Cc)
      compose(Lc, T.x, T.y, T.z, 0, 0, 0, 0.06 + 0.06 * hot)
      lp.eye.push(Lc, Cc, col.setRGB(0.6 + 5 * hot, 0.25 + 2.6 * hot, 0.05 + 0.9 * hot))
    }
  }
  // a porter (a DIP on eight gull-wing legs) carrying a reject slip of its own red
  function walker(x, y, z, ry, { s = 1, phase = 0, amp = 1, eye = EYE_BUSY }) {
    compose(Cc, x, y + amp * 0.025 * Math.abs(Math.sin(phase * 2)) * s, z, ry, 0, 0, s, s, s)
    compose(Lc, 0, 0.52, 0, 0, 0, 0, 1.9, 0.46, 0.92)
    lp.body.push(Lc, Cc)
    for (const sz of [-0.22, 0.22]) {
      compose(Lc, 0.95, 0.58, sz, 0, 0, 0, 0.06)
      lp.eye.push(Lc, Cc, eye)
    }
    for (let k = 0; k < 8; k++) {
      const side = k < 4 ? 1 : -1
      const i = k % 4
      const ph = phase + (i % 2 === (side > 0 ? 0 : 1) ? 0 : Math.PI)
      compose(Lc, -0.66 + i * 0.44, 0.42, -side * 0.42, side * (Math.PI / 2) + amp * 0.28 * Math.sin(ph), 0, amp * 0.28 * Math.max(0, Math.cos(ph)), 0.95, 0.95, 0.95)
      lp.legs.push(Lc, Cc)
    }
    compose(Lc, 0, 0.93, 0, 0.1, 0, 0, 1.25, 0.06, 0.78)
    lp.paper.push(Lc, Cc, SLIP)
  }
  // the fin tender: walks the ridge stop-and-go, works a fin with its hot tip at
  // each stop; the full disk folds it down (the sink pants under it) until the
  // free-wave, then it walks again
  function fin(t, sys, st0) {
    const x0 = tender.x0
    const span = tender.x1 - x0
    const midX = (x0 + tender.x1) / 2
    if (!life.vis(midX, card.hs.y + 2, tender.z, span / 2 + 3)) return
    const st = st0
    const alarm = sys.alarm
    const k = t * 0.21
    const f = frac(k)
    const go = smooth(0.55, 1, f)
    const moving = f > 0.55 ? 6 * ((f - 0.55) / 0.45) * (1 - (f - 0.55) / 0.45) * 0.67 : 0
    const dist = (Math.floor(k) + go) * 2.1
    const d = dist % (2 * span)
    const fwd = d < span
    let x = x0 + (fwd ? d : 2 * span - d)
    x = lerp(x, tender.rest, smooth(0.15, 0.6, st))
    const amp = Math.min(1, moving) * (1 - st) * (1 - alarm)
    const work = (1 - st) * (1 - alarm) * (f < 0.5 ? smooth(0.05, 0.15, f) * (1 - smooth(0.4, 0.5, f)) : 0)
    const hot = work * (0.55 + 0.45 * Math.sin(t * 37)) * (hash(Math.floor(t * 6) * 1.3) > 0.3 ? 1 : 0.3)
    const fold = smooth(0.3, 0.7, st)
    const y = card.hs.y + finH(x) + 0.02
    const ry = (fwd ? 0 : Math.PI) + (1 - amp) * 0.3 * Math.sin(t * 0.35)
    machine(x, y, tender.z, ry, {
      s: 1.3,
      phase: (dist / 0.5) * Math.PI,
      amp,
      fold,
      eye: alarm > 0.3 ? RED.led : st > 0.5 ? EYE_DIM : amp > 0.2 ? EYE_BUSY : EYE_OK,
      arm: { lift: lerp(0.3, -0.75, work) - 0.9 * fold, bend: lerp(-1.0, -0.9, work) - 0.9 * fold, hot },
    })
  }

  // ---- a DMA engine: a ceramic body on four spider legs, a two-link arm with a claw
  const L1 = 7.2
  const L2 = 6.8
  const _S = new THREE.Vector3()
  const _T = new THREE.Vector3()
  const _E = new THREE.Vector3()
  const _D = new THREE.Vector3()
  const _H = new THREE.Vector3()
  const _K = new THREE.Vector3()
  const _F = new THREE.Vector3()
  function dma(E, t, sys) {
    const v = life.vis(E.x, 6, E.z + 4, 14)
    if (!v) return
    const st = life.stall(E.drop.x, E.drop.z, t, sys, Q)
    const alarm = sys.alarm
    // queue depth on the pallet: the porters' jam
    const jam = st
    // the healthy cycle (8 s): pick, carry, lower, release, return
    const T = 8
    const f = frac(t / T + E.ph)
    const pickTop = V(E.pick.x, E.pick.y + 0.6 + 0.35 * Math.round(2 + 6 * jam), E.pick.z)
    const dropAt = E.drop.clone().add(V(0, 0.55, 0))
    const over = (p, h) => p.clone().add(V(0, h, 0))
    let tgt
    let carry = false
    let absorb = 0
    if (f < 0.12) {
      tgt = pickTop.clone().lerp(over(pickTop, 1.4), 1 - smooth(0, 0.08, f))
      carry = f > 0.06
    } else if (f < 0.42) {
      const k = smooth(0.12, 0.42, f)
      tgt = over(pickTop, 1.4).lerp(over(dropAt, 2.2), k)
      tgt.y += Math.sin(k * Math.PI) * 2.0
      carry = true
    } else if (f < 0.56) {
      tgt = over(dropAt, 2.2 * (1 - smooth(0.42, 0.52, f)))
      carry = f < 0.53
      absorb = smooth(0.5, 0.56, f)
    } else {
      const k = smooth(0.56, 1, f)
      tgt = over(dropAt, 0.2 + 2.0 * smooth(0.56, 0.62, f)).lerp(over(pickTop, 1.4), smooth(0.62, 1, f))
      tgt.y += Math.sin(k * Math.PI) * 1.6
    }
    // the stalled loop (4.5 s): hover with a block over the port, lower, ENOSPC (red), lift back
    const g = (t + E.ph * 4.5) / 4.5
    const fs = frac(g)
    const dip = smooth(0.2, 0.45, fs) * (1 - smooth(0.6, 0.9, fs))
    const tS = over(dropAt, 3.2 - 2.4 * dip)
    tgt.lerp(tS, st)
    if (st > 0.5) carry = true
    const red = st > 0.5 && fs > 0.42 && fs < 0.62 ? 1 - Math.abs(fs - 0.52) / 0.1 : 0
    // freeze on the alarm
    if (alarm > 0.3) tgt.copy(tS)
    // the body: leaning a touch toward its work
    const H = 5.6
    _S.set(E.x, Q + H + 1.25, E.z)
    const yaw = Math.atan2(-(tgt.z - _S.z), tgt.x - _S.x)
    const lean = 0.04 * Math.sin(t * 0.9 + E.ph * 6)
    compose(Cm, E.x, Q + H + 0.15 * Math.sin(t * 1.3 + E.ph * 5) * (1 - st), E.z, yaw, 0, lean, 1, 1, 1)
    compose(L, 0, 0, 0, 0, 0, 0, 3.2, 1.3, 2.6)
    lp.ceramic.push(L, Cm)
    compose(L, 0, 0.75, 0, 0, 0, 0, 2.4, 0.4, 2.0)
    lp.can.push(L, Cm)
    compose(L, 0, 1.05, 0, 0, 0, 0, 0.75, 0.22, 0.75)
    lp.brim.push(L, Cm)
    for (const sz of [-0.45, 0.45]) {
      compose(L, 1.62, 0.15, sz, 0, 0, 0, 0.13)
      lp.eye.push(L, Cm, alarm > 0.3 ? RED.led : st > 0.5 ? col.copy(AMBER_DIM) : col.copy(GREEN).multiplyScalar(0.8))
    }
    if (v === 1) {
      // four spider legs, planted while the body turns: hip, a high knee, a foot on its pad
      for (const a of [0.9, -0.9, Math.PI - 0.9, Math.PI + 0.9]) {
        const sw = 0.04 * Math.sin(t * 1.1 + a * 3 + E.ph * 7) * (1 - st)
        const ca = Math.cos(a + sw)
        const sa = -Math.sin(a + sw)
        const hip = _H.set(E.x + ca * 1.2, Q + H - 0.1, E.z + sa * 1.2)
        const knee = _K.set(E.x + ca * 4.6, Q + H + 2.6, E.z + sa * 4.6)
        const foot = _F.set(E.x + Math.cos(a) * 8.0, Q + 0.15, E.z - Math.sin(a) * 8.0)
        ARM.push(rodM(L, hip, knee, 0.36))
        ARM.push(rodM(L, knee, foot, 0.28))
        compose(L, knee.x, knee.y, knee.z, 0, 0, 0, 0.42)
        lp.brim.push(L)
      }
    }
    // the arm: two links in the vertical plane through the target
    _D.subVectors(tgt, _S)
    const hz = Math.hypot(_D.x, _D.z)
    const vt = _D.y
    const D = Math.min(L1 + L2 - 0.05, Math.max(Math.abs(L1 - L2) + 0.05, Math.hypot(hz, vt)))
    const a1 = Math.atan2(vt, hz) + Math.acos(clamp01((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D)))
    const dx = _D.x / (hz || 1)
    const dz = _D.z / (hz || 1)
    _E.set(_S.x + dx * Math.cos(a1) * L1, _S.y + Math.sin(a1) * L1, _S.z + dz * Math.cos(a1) * L1)
    _T.copy(tgt)
    ARM.push(rodM(L, _S, _E, 0.34))
    ARM.push(rodM(L, _E, _T, 0.26))
    compose(L, _E.x, _E.y, _E.z, 0, 0, 0, 0.5)
    lp.brim.push(L)
    compose(L, _S.x, _S.y, _S.z, 0, 0, 0, 0.6)
    lp.brim.push(L)
    // the claw: a wrist and two fingers, open when empty
    const open = carry ? 0.18 : 0.55
    for (const s2 of [-1, 1]) {
      const fa = V(_T.x + Math.cos(yaw + Math.PI / 2) * 0.25 * s2, _T.y, _T.z - Math.sin(yaw + Math.PI / 2) * 0.25 * s2)
      const fb = V(_T.x + Math.cos(yaw + Math.PI / 2) * (0.6 + open) * s2, _T.y - 0.95, _T.z - Math.sin(yaw + Math.PI / 2) * (0.6 + open) * s2)
      ARM.push(rodM(L, fa, fb, 0.16))
    }
    if (carry) {
      // the block: a black chip with its gold pads, red while ENOSPC bounces it
      const s2 = 1 - absorb
      compose(L, _T.x, _T.y - 1.05, _T.z, yaw, 0, 0, 1.6 * s2, 0.55 * s2, 1.2 * s2)
      lp.body.push(L)
      if (red > 0) {
        compose(L, _T.x, _T.y - 0.72, _T.z, yaw, 0, 0, 0.7, 0.05, 0.5)
        lp.eye.push(L, null, col.copy(RED.led).multiplyScalar(0.4 + 0.8 * red))
      }
    }
    // the pallet: blocks waiting (more while the porters queue)
    const nWait = Math.round(2 + 6 * jam)
    for (let k = 0; k < nWait; k++) {
      compose(L, E.pick.x + ((k % 2) - 0.5) * 1.8, E.pick.y + 0.36 + Math.floor(k / 2) * 0.62 + 0.28, E.pick.z + (hash(k + E.n) - 0.5) * 0.4, (hash(k * 3 + E.n) - 0.5) * 0.2, 0, 0, 1.6, 0.55, 1.2)
      lp.body.push(L)
    }
  }

  // the atlas rows this district used (probes: city.districts.harbour.atlas)
  const atlas = { from: atlas0, to: K.atlas.y + K.atlas.row }
  return { name: 'harbour', quay, bench, root, card, towers, engines, bells, atlas }
}

// ---------------------------------------------------------------- helpers
function mergeAll(list) {
  const pos = []
  const nor = []
  for (const g of list) {
    const p = g.attributes.position
    const n = g.attributes.normal
    for (let i = 0; i < p.count; i++) {
      pos.push(p.getX(i), p.getY(i), p.getZ(i))
      nor.push(n.getX(i), n.getY(i), n.getZ(i))
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
  return g
}
function nearestU(curve, p) {
  let best = 0
  let bd = Infinity
  for (let i = 0; i <= 400; i++) {
    const q = curve.getPointAt(i / 400)
    const d = (q.x - p.x) ** 2 + (q.z - p.z) ** 2
    if (d < bd) {
      bd = d
      best = i / 400
    }
  }
  return best
}
