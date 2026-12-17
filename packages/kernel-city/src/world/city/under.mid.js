// The Undercliff's middle: the Allotments (memory), the Scheduler's Theatre
// under its iron-and-glass shed (bedrock CPU stages, the scheduler clock and
// its named wheels, the flyball governor, the run queue), the Clock Tower
// drum, and the Kernel Guild Hall on the lower terrace.
import * as THREE from 'three'
import { C, M, box, cyl, roof, gable, gearGeo, glyphGeo, FONTS, fit, paperSlip, hash } from './kit.js'
import { KC, frame, gear, boss, lantern, column, railing, engineHouse, shed } from './under.kit.js'

const U15 = 15
const U6 = 6

// ================================================================ THE ALLOTMENTS (memory)
export function buildAllotments(k) {
  const { c, A, out } = k
  const { add, sign } = c
  const y = U15
  let n = 0
  for (let r = 0; r < 4; r++)
    for (let cc = 0; cc < 6; cc++) {
      if (r === 3 && cc < 2) continue
      const x = -98 + cc * 11
      const z = -20 + r * 9
      // a raised bed: pale stone kerbs, tilled soil, rows of greens; a cold frame on some
      for (const [w, d, dx, dz] of [[9.1, 0.22, 0, 3.42], [9.1, 0.22, 0, -3.42], [0.22, 7, 4.44, 0], [0.22, 7, -4.44, 0]]) add('stone', box(w, 0.55, d), M(x + dx, y + 0.275, z + dz), KC.stone)
      add('paint', box(8.7, 0.45, 6.7), M(x, y + 0.225, z), '#5a4330')
      const crop = hash(n * 7.1)
      for (let row = 0; row < 4; row++)
        for (let j = 0; j < 7; j++) {
          if (hash(n * 13 + row * 7 + j) > 0.82) continue
          const px = x - 3.6 + j * 1.2
          const pz = z - 2.6 + row * 1.45
          if (crop < 0.5) add('paint', new THREE.ConeGeometry(0.32, 0.55, 5), M(px, y + 0.72, pz), '#6a8f48')
          else add('paint', new THREE.SphereGeometry(0.3, 6, 4), M(px, y + 0.6, pz), crop > 0.8 ? '#8a9a48' : '#6a8f48')
        }
      if (hash(n * 3.3) > 0.55) {
        add('oak', box(2.6, 0.5, 1.3), M(x + 2.5, y + 0.7, z + 2.2), KC.oakDark)
        add('glass', box(2.5, 0.05, 1.25), M(x + 2.5, y + 1.0, z + 2.2, 0, 0.18), 0xffffff)
      }
      // the frame number on an iron post
      add('iron', cyl(0.05, 0.06, 1.4, 6), M(x + 4.2, y + 0.7, z + 3.6), C.ironGreen)
      sign(1.2, 0.42, [{ t: `PFN ${4096 + n * 512}`, f: FONTS.mono, w: '700' }], { bg: C.enamelCream, fg: KC.navyT, ppm: 120, rivets: false }, M(x + 4.2, y + 1.55, z + 3.66))
      n++
    }
  // a lamp at every crossing of the paths, and along the paths between the plots
  for (let i = 0; i < 6; i++) c.lamp(-104 + i * 13, y, -26)
  for (const [lx, lz] of [[-81.5, -15.5], [-59.5, -15.5], [-92.5, -6.5], [-70.5, -6.5], [-48.5, -6.5], [-59.5, 2.5]]) c.lamp(lx, y, lz)
  // the Map Office (page tables): Portland stone, a chart of tables on its face
  {
    const f = frame(-71.6, y, -36, 0)
    engineHouse(c, f, 12, 8, 7, { wall: 'stone', tint: KC.stone, pilasters: false, roof: 'flat', bays: 3, front: false, door: { x: -3.6, w: 1.8, h: 3.0 }, lit: 0.9 })
    c.plate(
      4.6,
      2.6,
      (g, W, H) => {
        g.fillStyle = '#e8dcbc'
        g.fillRect(0, 0, W, H)
        g.strokeStyle = '#1b2a4a'
        g.lineWidth = 4
        g.strokeRect(6, 6, W - 12, H - 12)
        const cols = [['PGD', 1], ['PUD', 3], ['PMD', 6], ['PTE', 10]]
        cols.forEach(([t, n2], i) => {
          const x0 = 20 + i * ((W - 40) / 4)
          const cw = (W - 40) / 4 - 24
          g.fillStyle = '#1b2a4a'
          g.textAlign = 'center'
          g.textBaseline = 'middle'
          fit(g, t, x0 + cw / 2, 34, cw, 30, FONTS.copper, '700')
          for (let r = 0; r < n2; r++) {
            const yy = 60 + r * ((H - 80) / 10)
            g.strokeRect(x0, yy, cw, (H - 80) / 10 - 4)
            if (i < 3 && r === n2 - 1) {
              g.beginPath()
              g.moveTo(x0 + cw, yy + 8)
              g.lineTo(x0 + cw + 24, yy + 30)
              g.stroke()
            }
          }
        })
      },
      f(1.8, 3.4, 4.02),
      { ppm: 100 },
    )
    sign(5.6, 0.9, [{ t: 'MAP OFFICE', f: FONTS.didot }, { t: 'page tables · virtual to physical', f: FONTS.gill }], { bg: C.enamelNavy, fg: C.cream, sizes: [52, 24], ppm: 120 }, f(0, 6.1, 4.1))
  }
  // the Buddy Land Office (free blocks in pairs)
  {
    const f = frame(-96, y, -36, 0)
    engineHouse(c, f, 10, 7, 6.0, { roof: 'x', rh: 2.4, bays: 3, door: { x: 0, w: 1.6, h: 2.8 }, tint: KC.brickRed })
    sign(5.4, 0.8, [{ t: 'BUDDY LAND OFFICE', f: FONTS.didot }, { t: 'free pages granted in pairs', f: FONTS.gill }], { bg: C.enamelGreen, fg: C.gold, sizes: [46, 22], ppm: 120 }, f(0, 4.9, 3.72))
  }
  // the Slab Bakery (kmalloc), with its oven chimney
  {
    const f = frame(-46, y, -36, 0)
    engineHouse(c, f, 10, 7, 5.5, { roof: 'x', rh: 2.6, bays: 3, front: false, door: { x: -3.2, w: 1.4, h: 2.7 }, lit: 1 })
    add('window', new THREE.PlaneGeometry(5.4, 2.2), f(1.2, 1.9, 3.52), KC.glassWarm)
    add('oak', box(5.8, 0.2, 0.3), f(1.2, 0.75, 3.6), KC.oakDark)
    for (const dx of [-1.5, 0, 1.5]) add('oak', box(0.1, 2.2, 0.08), f(1.2 + dx, 1.9, 3.56), KC.oakDark)
    add('brick', box(1.1, 4.4, 1.1), f(3, 7.2, -1), KC.brickDark)
    add('stone', box(1.3, 0.25, 1.3), f(3, 9.5, -1), KC.stone)
    out.chimneys.push(f.p(3, 9.7, -1))
    add('paint', box(9.4, 0.9, 0.08), f(0, 4.0, 3.74), C.enamelGreen)
    sign(5.2, 0.72, [{ t: 'SLAB BAKERY', f: FONTS.didot }, { t: 'kmalloc · fresh objects while you wait', f: FONTS.gill }], { bg: C.enamelGreen, fg: C.gold, sizes: [46, 22], ppm: 120 }, f(0, 4.0, 3.8))
  }
  // the tmpfs tent pegged into the soil at the west edge
  {
    const x = -103
    const z = 8
    add('paint', new THREE.ConeGeometry(3.4, 4.6, 6, 1, true), M(x, y + 2.3, z), KC.canvas)
    add('oak', cyl(0.07, 0.07, 5.0, 6), M(x, y + 2.5, z), KC.oak)
    add('brass', new THREE.SphereGeometry(0.12, 8, 6), M(x, y + 5.0, z), C.brass)
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2
      const px = x + Math.cos(a) * 4.4
      const pz = z + Math.sin(a) * 4.4
      add('oak', box(0.08, 0.35, 0.08), M(px, y + 0.17, pz), KC.oakDark)
      const top = new THREE.Vector3(x + Math.cos(a) * 3.0, y + 0.6, z + Math.sin(a) * 3.0)
      const bot = new THREE.Vector3(px, y + 0.3, pz)
      add('iron', new THREE.CylinderGeometry(0.015, 0.015, top.distanceTo(bot), 3), new THREE.Matrix4().compose(top.clone().lerp(bot, 0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), bot.clone().sub(top).normalize()), new THREE.Vector3(1, 1, 1)), '#a89878')
    }
    add('paint', box(1.4, 2.0, 0.04), M(x, y + 1.0, z + 2.93, 0, -0.55), '#2a2420')
    sign(2.4, 0.6, [{ t: 'tmpfs', f: FONTS.mono, w: '700' }, { t: 'in memory only', f: FONTS.gill }], { bg: C.enamelCream, fg: KC.navyT, sizes: [36, 20], ppm: 160 }, M(x, y + 1.1, z + 4.4))
    add('iron', box(0.06, 1.1, 0.06), M(x - 0.9, y + 0.55, z + 4.36), C.ironGreen)
    add('iron', box(0.06, 1.1, 0.06), M(x + 0.9, y + 0.55, z + 4.36), C.ironGreen)
  }
  A.set('allotments', new THREE.Vector3(-71, y, -26), 0)
  // lower terrace: the Bailiff's hut (kswapd) and the Reaper's desk (OOM)
  {
    const f = frame(-50, U6, 28, 0)
    engineHouse(c, f, 6, 5, 3.8, { roof: 'x', rh: 1.8, bays: 2, door: { x: -1.2, w: 1.2, h: 2.4 }, sides: false, winH: 1.3, winY: 1.1 })
    sign(3.2, 0.6, [{ t: 'kswapd', f: FONTS.mono, w: '700' }, { t: "the bailiff's hut", f: FONTS.gill }], { bg: C.enamelNavy, fg: C.cream, sizes: [32, 20], ppm: 150 }, f(0.9, 3.05, 2.72))
    // his barrow of reclaimed pages
    add('oak', box(1.4, 0.5, 0.8), f(2.6, 0.55, 3.6, 0.3), KC.oak)
    add('iron', cyl(0.22, 0.22, 0.08, 10).rotateX(Math.PI / 2), f(3.3, 0.22, 3.8, 0.3 + Math.PI / 2), C.iron)
  }
  {
    const f = frame(-70, U6, 28, 0)
    add('oak', box(2.6, 0.85, 1.3), f(0, 0.425, 0), KC.oakDark)
    add('oak', box(2.8, 0.08, 1.5), f(0, 0.89, 0), KC.oak)
    for (const [x, z] of [[-1.7, -1.3], [1.7, -1.3], [-1.7, 1.3], [1.7, 1.3]]) add('iron', cyl(0.06, 0.07, 3.0, 6), f(x, 1.5, z), C.iron)
    // a slate canopy: the red is the enamel board's alone (lit, not glowing)
    add('slate', box(4.0, 0.12, 3.2), f(0, 3.06, 0), '#ffffff')
    add('iron', box(4.04, 0.16, 0.06), f(0, 3.0, 1.6), C.ironGreen)
    sign(3.4, 0.62, [{ t: 'OOM KILLER', f: FONTS.copper }, { t: "the reaper's desk · out of memory", f: FONTS.gill }], { bg: C.redEnamel, fg: '#f4ead0', sizes: [36, 18], ppm: 150 }, f(0, 3.55, 1.62))
    lantern(c, out, f.p(1.2, 0.92 + 0.35, -0.2).x, U6 + 1.27, f.p(0, 0, -0.2).z, { bracket: 0, s: 0.7 })
  }
}

// ================================================================ THE SCHEDULER'S THEATRE
export function buildTheatre(k) {
  const { c, A, out, root, spin } = k
  const { add, sign, plate } = c
  const y = U15
  // ---- the shed over it (no camera passes through its volume: the drum
  // shots stand east of x = 30, the cold-open crane is over the Allotments)
  shed(c, { x0: -28, x1: 28, zN: -42, zS: 8, y0: y, yN: y + 15, yS: y + 11, yC: y + 29, bay: 8, glaze: [0.06, 0.62], skip: (x, u) => u < 0.5 && Math.abs(x) < 9 })
  // the name boards hang either side of the clock's sight line, out in front
  // of the colonnade on iron brackets from the eaves girder (no column
  // crosses a letter)
  for (const [bx, lines, o] of [
    [-15.5, [{ t: "THE SCHEDULER'S THEATRE", f: FONTS.didot }], {}],
    [15.5, [{ t: 'EEVDF', f: FONTS.didot }, { t: 'earliest eligible virtual deadline first', f: FONTS.gill }], { sizes: [50, 24] }],
  ]) {
    sign(11, 1.1, lines, { bg: C.enamelGreen, fg: C.gold, ...o }, M(bx, y + 10.15, 9.35))
    for (const dx of [-4.2, 4.2]) {
      add('iron', box(0.08, 0.08, 1.5), M(bx + dx, y + 10.95, 8.55), C.ironGreen)
      add('iron', box(0.05, 0.3, 0.05), M(bx + dx, y + 10.8, 9.3), C.ironGreen)
      add('iron', box(0.06, 0.06, 0.9), M(bx + dx, y + 10.55, 8.6, 0, 0.6), C.ironGreen)
    }
  }

  // ---- one stage per hardware thread, cut from bedrock
  for (let i = 0; i < 8; i++) {
    const row = Math.floor(i / 4)
    const x = -21 + (i % 4) * 14
    const z = -22 + row * 18
    const f = frame(x, y, z, 0)
    // the stage: a brick plinth on a stone base course, an oak deck (its top
    // at 1.5 as before) with a stone nosing
    add('stone', box(9.7, 0.3, 4.5), f(0, 0.15, 0), KC.stoneDark)
    add('brick', box(9.4, 1.1, 4.2), f(0, 0.85, 0), KC.brickRed)
    add('oak', box(9.4, 0.2, 4.2), f(0, 1.4, 0), KC.oak)
    add('stone', box(9.7, 0.14, 0.42), f(0, 1.44, 2.2), KC.stone)
    // proscenium: stone pilasters and crown with gilt edges, a brass arch,
    // a navy backdrop in a gilt frame, green velvet wings and pelmet
    for (const s of [-1, 1]) {
      add('stone', box(0.5, 5.4, 0.5), f(s * 4.6, 1.5 + 2.7, -2.0), KC.stone)
      add('brass', box(0.56, 0.1, 0.56), f(s * 4.6, 2.2, -2.0), C.brass)
      add('brass', box(0.6, 0.12, 0.6), f(s * 4.6, 6.85, -2.0), C.brass)
    }
    add('stone', box(9.8, 0.8, 0.5), f(0, 7.3, -2.0), KC.stone)
    for (const yy of [6.9, 7.7]) add('brass', box(9.8, 0.06, 0.06), f(0, yy, -1.74), C.brass)
    add('brass', new THREE.TorusGeometry(4.1, 0.1, 4, 20, Math.PI), f(0, 3.0, -1.85), C.brass)
    add('paint', box(9.0, 5.4, 0.1), f(0, 4.2, -2.25), '#2A3A66')
    for (let q = 0; q < 10; q++) add('paint', box(0.07, 5.2, 0.12), f(-4.05 + q * 0.9, 4.2, -2.18), '#22305a')
    for (const s of [-1, 1]) add('brass', box(0.07, 5.3, 0.08), f(s * 4.3, 4.2, -2.17), C.brass)
    add('brass', box(8.66, 0.07, 0.08), f(0, 6.82, -2.17), C.brass)
    add('paint', box(8.4, 0.7, 0.14), f(0, 6.55, -1.95), '#2f5f4f')
    add('brass', box(8.4, 0.08, 0.16), f(0, 6.2, -1.94), C.brass)
    for (const s of [-1, 1]) add('paint', box(1.0, 4.6, 0.3), f(s * 3.85, 4.05, -1.9, 0, 0, s * 0.03), '#2f5f4f')
    sign(1.4, 0.45, [{ t: `CPU ${i}`, f: FONTS.didot }], { bg: C.enamelCream, fg: KC.navyT, ppm: 220 }, f(0, 7.3, -1.72))
    // footlights: a brass trough and a gas strip along the deck's front
    add('brass', box(8.6, 0.12, 0.25), f(0, 1.56, 1.9), C.brass)
    add('glow', box(8.3, 0.05, 0.08), f(0, 1.64, 1.88), C.gasSmall)
    c.pool.push([f.p(0, 0, 0.6).x, y + 1.5, f.p(0, 0, 0.6).z, 6, 0.85])
    c.pool.push([f.p(0, 0, 0).x, y + 1.5, f.p(0, 0, 0).z, 4, 1.2])
    // the queue line at the stage door (per-CPU run queue)
    for (let q = 0; q < 4; q++) add('brass', cyl(0.06, 0.08, 1.0, 6), f(-3 + q * 2, 0.5, 3.6), C.brass)
    add('iron', cyl(0.035, 0.035, 6.0, 5).rotateZ(Math.PI / 2), f(0, 0.9, 3.6), '#3a1d1a')
    // the night watchman's lantern on idle stages (PID 0)
    if (i % 3 === 1) {
      add('iron', box(0.3, 0.05, 0.3), f(2.6, 1.55, 0.4), C.iron)
      c.globe(f.p(2.6, 0, 0.4).x, y + 1.8, f.p(0, 0, 0.4).z, 0.12)
      out.lampsK.push(f.p(2.6, 2.0, 0.4))
    }
    A.set(`cpu.${i}`, f.p(0, 1.4, 0), 0)
  }

  // ---- the scheduler clock on its iron screen at the back, and its wheels
  {
    const cy = y + 11
    const cz = -36.6
    // screen: two lattice legs and girders
    for (const s of [-1, 1]) {
      add('iron', box(0.6, 15.5, 0.6), M(s * 13, y + 7.75, -38.3), C.ironGreen)
      add('stone', box(1.4, 0.8, 1.4), M(s * 13, y + 0.4, -38.3), KC.stone)
    }
    for (const yy of [y + 4.5, y + 15.2]) add('iron', box(26.6, 0.5, 0.5), M(0, yy, -38.3), C.ironGreen)
    for (let x = -12.5; x < 12.5; x += 1.25) add('iron', box(0.1, 1.4, 0.1), M(x + 0.625, y + 15.2 - 0.95, -38.3, 0, 0, (Math.round(x / 1.25) % 2 ? 1 : -1) * 0.7), C.ironGreen)
    // the named wheels behind the dial
    const wheels = [
      [-7.0, cy - 2.2, 4.2, 56, 0.06, C.brass, 'CPU 0–3', 'run queue', 1.0],
      [6.6, cy + 0.6, 2.6, 34, -0.097, C.copper, 'CPU 4–7', 'run queue', 0.85],
      [6.4, cy - 4.3, 1.5, 20, 0.17, C.brass, 'TIMER IRQ', '250 Hz', 0.62],
      [-11.0, cy + 3.0, 1.9, 26, -0.13, C.copper, 'jiffies', '+1 per tick', 0.62],
    ]
    for (const [gx, gy, r, teeth, speed, col, t1, t2, br] of wheels) gear(c, spin, M(gx, gy, -37.55), { r, teeth, thick: 0.5, spokes: r > 2 ? 8 : 5, color: col, speed, label: t1, sub: t2, bossR: br, bossPpm: 140 })
    // the dial: iron drum, brass bezel, cream face (gas-lit behind the bezel)
    add('iron', cyl(4.6, 4.6, 0.7, 48).rotateX(Math.PI / 2), M(0, cy, cz - 0.25), C.ironGreen)
    add('brass', new THREE.TorusGeometry(4.42, 0.22, 10, 64), M(0, cy, cz + 0.15), C.brass)
    add('glow', new THREE.TorusGeometry(4.68, 0.06, 4, 64), M(0, cy, cz - 0.02), C.gasSmall)
    plate(
      8.6,
      8.6,
      (g, W) => {
        const r = W / 2
        g.fillStyle = '#0d0b09'
        g.fillRect(0, 0, W, W)
        g.fillStyle = '#efe6cf'
        g.beginPath()
        g.arc(r, r, r - 2, 0, Math.PI * 2)
        g.fill()
        g.translate(r, r)
        g.strokeStyle = '#1a1612'
        for (let i = 0; i < 60; i++) {
          const a = (i / 60) * Math.PI * 2
          g.lineWidth = i % 5 ? 3 : 8
          g.beginPath()
          g.moveTo(Math.sin(a) * r * 0.92, -Math.cos(a) * r * 0.92)
          g.lineTo(Math.sin(a) * r * (i % 5 ? 0.88 : 0.84), -Math.cos(a) * r * (i % 5 ? 0.88 : 0.84))
          g.stroke()
        }
        const rom = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']
        g.fillStyle = '#1a1612'
        g.textAlign = 'center'
        g.textBaseline = 'middle'
        g.font = `700 ${r * 0.13}px ${FONTS.didot}`
        rom.forEach((t, i) => {
          const a = (i / 12) * Math.PI * 2
          g.fillText(t, Math.sin(a) * r * 0.72, -Math.cos(a) * r * 0.72)
        })
        g.font = `700 ${r * 0.085}px ${FONTS.copper}`
        g.fillText('THE SCHEDULER', 0, -r * 0.38)
        g.font = `600 ${r * 0.055}px ${FONTS.gill}`
        g.fillText('earliest eligible deadline first · HZ 250', 0, -r * 0.27)
        for (const [sx, lab] of [[-r * 0.3, 'CPU 0–3'], [r * 0.3, 'CPU 4–7']]) {
          g.strokeStyle = '#1b2a4a'
          g.lineWidth = 3
          g.beginPath()
          g.arc(sx, r * 0.3, r * 0.17, 0, Math.PI * 2)
          g.stroke()
          for (let i = 0; i < 12; i++) {
            const a = (i / 12) * Math.PI * 2
            g.beginPath()
            g.moveTo(sx + Math.sin(a) * r * 0.17, r * 0.3 - Math.cos(a) * r * 0.17)
            g.lineTo(sx + Math.sin(a) * r * 0.14, r * 0.3 - Math.cos(a) * r * 0.14)
            g.stroke()
          }
          g.fillStyle = '#1b2a4a'
          g.font = `700 ${r * 0.05}px ${FONTS.gill}`
          g.fillText(lab, sx, r * 0.53)
        }
      },
      M(0, cy, cz + 0.12),
      { ppm: 56, back: false, circle: true },
    )
    // hands: the big sweep (a turn a minute), the slow hand, the CPU sub-dials
    const hand = (len, w, back = 0.2) => box(w, len + back, 0.05).translate(0, (len - back) / 2, 0)
    spin.add(hand(3.5, 0.16), M(0, cy, cz + 0.28), C.iron, { speed: -1 / 60 })
    spin.add(hand(2.4, 0.3), M(0, cy, cz + 0.22), C.iron, { speed: -1 / 900, phase: 0.31 })
    spin.add(cyl(0.3, 0.3, 0.1, 16).rotateX(Math.PI / 2), M(0, cy, cz + 0.32), C.brass, { speed: 0 })
    spin.add(hand(0.62, 0.07, 0.1), M(-1.29, cy - 1.29, cz + 0.2), C.iron, { speed: -0.37 })
    spin.add(hand(0.62, 0.07, 0.1), M(1.29, cy - 1.29, cz + 0.2), C.iron, { speed: -0.29, phase: 0.4 })
    c.pool.push([0, y + 0.02, -33, 8, 0.6])
    c.pool.push([0, y + 0.02, -30, 10, 0.4])
  }

  // ---- the flyball governor on its pedestal, and the run queue round it
  {
    const gx = 0
    const gz = -12.5
    add('stone', box(2.2, 1.0, 2.2), M(gx, y + 0.5, gz), KC.stone)
    add('iron', cyl(0.25, 0.4, 3.2, 12), M(gx, y + 2.6, gz), C.ironGreen)
    add('brass', cyl(0.5, 0.5, 0.3, 16), M(gx, y + 4.3, gz), C.brass)
    sign(1.8, 0.5, [{ t: 'GOVERNOR', f: FONTS.copper }, { t: 'load average 1.00', f: FONTS.gill }], { bg: C.enamelNavy, fg: C.cream, sizes: [40, 24], ppm: 200 }, M(gx, y + 0.6, gz + 1.12))
    // spindle, arms, balls and sleeve all turn about the spindle
    const parts = [cyl(0.06, 0.06, 2.4, 8).translate(0, 1.2, 0), new THREE.SphereGeometry(0.12, 10, 8).translate(0, 2.45, 0), cyl(0.16, 0.16, 0.3, 10).translate(0, 0.9, 0)]
    for (const s of [-1, 1]) {
      const a = s * 0.62
      const arm = cyl(0.035, 0.035, 1.4, 6).translate(0, -0.7, 0).applyMatrix4(new THREE.Matrix4().makeRotationZ(a)).translate(0, 2.4, 0)
      parts.push(arm)
      const bx = Math.sin(a) * 1.4
      const by = 2.4 - Math.cos(a) * 1.4
      parts.push(new THREE.SphereGeometry(0.3, 14, 10).translate(bx, by, 0))
      parts.push(cyl(0.025, 0.025, Math.hypot(bx * 0.5, by - 0.9), 5).translate(0, Math.hypot(bx * 0.5, by - 0.9) / 2, 0).applyMatrix4(new THREE.Matrix4().makeRotationZ(-Math.atan2(bx * 0.5, by - 0.9))).translate(0, 0.9, 0))
    }
    spin.add(parts, M(gx, y + 4.45, gz), C.brass, { speed: 0.55, axis: 'y' })
    // the run queue: an oval rail, PID tokens riding it
    const rq = []
    for (let i = 0; i <= 64; i++) {
      const a = (i / 64) * Math.PI * 2
      rq.push(new THREE.Vector3(gx + Math.cos(a) * 9.0, y + 0.95, gz + Math.sin(a) * 2.9))
    }
    add('brass', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rq, true), 96, 0.06, 6, true), null, C.brass)
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2
      add('iron', cyl(0.05, 0.07, 0.95, 6), M(gx + Math.cos(a) * 9.0, y + 0.47, gz + Math.sin(a) * 2.9), C.ironGreen)
    }
    sign(2.4, 0.55, [{ t: 'RUN QUEUE', f: FONTS.copper }, { t: 'step up · take a turn · step down', f: FONTS.gill }], { bg: C.enamelGreen, fg: C.gold, sizes: [44, 22], ppm: 180 }, M(gx + 9.8, y + 1.4, gz + 2.2, 0.8))
    // the PID tokens waiting on the rail, enamel discs on brass pins (static
    // plates: a moving token mesh cost a draw call, a program and a texture);
    // the one at the front has stepped up for its turn
    const pids = [1, 2, 311, 402, 777, 903, 1024, 1144, 1203, 1312, 1555, 1701, 1902, 2048, 2222, 2401]
    pids.forEach((pid, i) => {
      const a = (i / pids.length) * Math.PI * 2 + Math.PI / 2
      const tx = gx + Math.cos(a) * 9.0
      const tz = gz + Math.sin(a) * 2.9
      const tang = Math.atan2(-Math.sin(a) * 9.0, Math.cos(a) * 2.9)
      const lift = i === 0 ? 0.5 : 0
      add('brass', cyl(0.025, 0.025, 0.42 + lift, 5), M(tx, y + 1.0 + (0.42 + lift) / 2 - 0.05, tz), C.brass)
      plate(
        0.62,
        0.62,
        (g, W) => {
          g.fillStyle = '#d8a850'
          g.fillRect(0, 0, W, W)
          g.fillStyle = '#efe6cf'
          g.beginPath()
          g.arc(W / 2, W / 2, W * 0.42, 0, Math.PI * 2)
          g.fill()
          g.fillStyle = '#1b2a4a'
          g.textAlign = 'center'
          g.textBaseline = 'middle'
          fit(g, String(pid), W / 2, W * 0.52, W * 0.7, W * 0.32, FONTS.mono, '700')
        },
        M(tx, y + 1.36 + lift, tz, tang + Math.PI / 2),
        { ppm: 120, both: true, circle: true, backCol: C.brass },
      )
    })
    c.pool.push([gx, y + 0.02, gz, 9, 0.45])
  }
  // steam gratings in the aisle between the stage pairs
  for (const sx of [-14, 14]) {
    add('iron', box(1.3, 0.05, 0.9), M(sx, y + 0.03, -13), '#2a2c30')
    for (let q = 0; q < 7; q++) add('iron', box(0.05, 0.06, 0.9), M(sx - 0.6 + q * 0.2, y + 0.06, -13), C.iron)
    out.puffs.push({ pos: [sx, y + 0.3, -13], rate: 0.4, n: 6, rise: 3.5, size: 1.4, col: [0.75, 0.72, 0.7], a: 0.28, seed: sx > 0 ? 71 : 72, wind: [0.3, 0, 0.6], kind: 'steam' })
  }
  A.set('theatre', new THREE.Vector3(0, y, -12), 0)
  for (const x of [-31, 31]) for (const z of [-30, -4]) c.lamp(x, y, z)
}

// ================================================================ THE CLOCK TOWER (the band is ring.js's)
export function buildClockTower(k) {
  const { c, A, out, spin } = k
  const { add, sign } = c
  const x = 40
  const z = -38
  const y = U15
  add('stone', cyl(7.4, 7.8, 1.2, 48), M(x, y + 0.6, z), KC.stone)
  add('stone', cyl(7.0, 7.4, 0.2, 48), M(x, y + 1.3, z), KC.stoneDark)
  // the drum: an "O" in plan, brick, stone bands clear of the tape (25.3-26.7)
  const ringShape = (ro, ri) => {
    const s = new THREE.Shape()
    s.absarc(0, 0, ro, 0, Math.PI * 2, false)
    const h = new THREE.Path()
    h.absarc(0, 0, ri, 0, Math.PI * 2, true)
    s.holes.push(h)
    return s
  }
  const drum = new THREE.ExtrudeGeometry(ringShape(6.0, 4.0), { depth: 14, bevelEnabled: false, curveSegments: 48 })
  drum.rotateX(-Math.PI / 2)
  add('brick', drum, M(x, y + 1.2, z), KC.brickRed)
  for (const [yy, h] of [[y + 1.4, 0.5], [y + 9.9, 0.35], [y + 12.6, 0.3]]) add('stone', cyl(6.12, 6.12, h, 48, 0, true), M(x, yy, z), KC.stone)
  // brick pilasters between the bands (not across the tape)
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + Math.PI / 12
    for (const [y0, y1] of [[y + 1.65, y + 9.7], [y + 12.75, y + 14.6]]) add('brick', box(0.7, y1 - y0, 0.25), M(x + Math.sin(a) * 6.05, (y0 + y1) / 2, z + Math.cos(a) * 6.05, a), KC.brickDark)
  }
  // cornice: corbel table and a stone ring, then the lantern stage
  add('stone', new THREE.ExtrudeGeometry(ringShape(6.7, 3.6), { depth: 0.7, bevelEnabled: false, curveSegments: 48 }).rotateX(-Math.PI / 2), M(x, y + 15.2, z), KC.stone)
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2
    add('stone', box(0.5, 0.6, 0.7), M(x + Math.sin(a) * 6.25, y + 14.9, z + Math.cos(a) * 6.25, a), KC.stoneDark)
  }
  // a cast-iron railing round the cornice: balusters, two rails, and eight
  // heavier posts with brass ball finials
  {
    const rr = 6.3
    const ry0 = y + 15.9
    const nb = Math.round((2 * Math.PI * rr) / 0.45)
    for (let i = 0; i < nb; i++) {
      const a = (i / nb) * Math.PI * 2
      add('iron', cyl(0.04, 0.04, 0.9, 5), M(x + Math.sin(a) * rr, ry0 + 0.45, z + Math.cos(a) * rr), C.ironGreen)
    }
    add('iron', new THREE.TorusGeometry(rr, 0.05, 5, 72), M(x, ry0 + 0.9, z, 0, Math.PI / 2), C.ironGreen)
    add('iron', new THREE.TorusGeometry(rr, 0.035, 4, 72), M(x, ry0 + 0.14, z, 0, Math.PI / 2), C.ironGreen)
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8
      add('iron', cyl(0.08, 0.1, 1.0, 8), M(x + Math.sin(a) * rr, ry0 + 0.5, z + Math.cos(a) * rr), C.ironGreen)
      add('brass', new THREE.SphereGeometry(0.12, 10, 8), M(x + Math.sin(a) * rr, ry0 + 1.1, z + Math.cos(a) * rr), C.brass)
    }
  }
  // the lantern: eight iron columns, a copper dome, the tick bell inside
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2
    add('iron', cyl(0.14, 0.16, 3.4, 8), M(x + Math.sin(a) * 2.9, y + 17.6, z + Math.cos(a) * 2.9), C.ironGreen)
  }
  add('iron', new THREE.TorusGeometry(3.0, 0.14, 6, 32), M(x, y + 19.35, z, 0, Math.PI / 2), C.ironGreen)
  add('paint', new THREE.SphereGeometry(3.3, 24, 8, 0, Math.PI * 2, 0, Math.PI / 2), M(x, y + 19.4, z), '#4f7f6c')
  add('brass', cyl(0.06, 0.1, 1.4, 6), M(x, y + 23.3, z), C.brass)
  add('brass', new THREE.SphereGeometry(0.22, 10, 8), M(x, y + 24.0, z), C.brass)
  add('brass', new THREE.SphereGeometry(1.1, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55).translate(0, -1.0, 0), M(x, y + 19.0, z), C.brass)
  add('iron', box(0.12, 2.2, 0.12), M(x + 0.9, y + 17.6, z, 0, 0, 0.35), C.iron)
  c.globe(x, y + 17.3, z, 0.35)
  out.lampsK.push(new THREE.Vector3(x, y + 17.3, z))
  // the gas-lit timer wheel on the drum's south face: not a clock. 250 fine
  // graduations (HZ 250: the jiffies of one second), one sweep hand that
  // goes round once a second; no hour hand, so it never shows a wrong time
  {
    const dz = z + 6.05
    const dy = y + 7.6
    const r = 1.7
    add('iron', cyl(r + 0.25, r + 0.25, 0.6, 40).rotateX(Math.PI / 2), M(x, dy, dz - 0.1), C.ironGreen)
    add('brass', new THREE.TorusGeometry(r + 0.08, 0.12, 8, 48), M(x, dy, dz + 0.22), C.brass)
    add('glow', new THREE.CircleGeometry(r, 48), M(x, dy, dz + 0.21), new THREE.Color(0.8, 0.7, 0.5))
    for (let i = 0; i < 250; i++) {
      const a = (i / 250) * Math.PI * 2
      const L = i % 25 === 0 ? 0.32 : i % 5 === 0 ? 0.17 : 0.09
      const w = i % 25 === 0 ? 0.05 : 0.016
      const rc = r * 0.94 - L / 2
      add('iron', box(w, L, 0.02), M(x + Math.sin(a) * rc, dy + Math.cos(a) * rc, dz + 0.23, 0, 0, -a), '#15171a')
    }
    sign(1.05, 0.3, [{ t: 'HZ 250', f: FONTS.didot }], { bg: C.enamelCream, fg: KC.navyT, ppm: 240, rivets: false }, M(x, dy + 0.62, dz + 0.235))
    sign(0.9, 0.26, [{ t: 'jiffies', f: FONTS.gill }], { bg: C.enamelCream, fg: KC.navyT, ppm: 240, rivets: false }, M(x, dy - 0.64, dz + 0.235))
    // the sweep hand with its counterweight tail
    spin.add([box(0.07, r * 0.92, 0.03).translate(0, r * 0.36, 0), box(0.16, 0.36, 0.03).translate(0, -0.3, 0)], M(x, dy, dz + 0.26), C.iron, { speed: -1 })
    add('brass', cyl(0.12, 0.12, 0.08, 12).rotateX(Math.PI / 2), M(x, dy, dz + 0.3), C.brass)
    sign(3.4, 0.62, [{ t: 'THE CLOCK TOWER', f: FONTS.didot }, { t: 'timers · jiffies · the kernel log', f: FONTS.gill }], { bg: C.enamelGreen, fg: C.gold, sizes: [40, 22], ppm: 180 }, M(x, y + 4.75, z + 6.32))
  }
  // the door
  {
    const dz = z + 6.0
    add('stone', box(2.3, 3.0, 0.5), M(x, y + 1.2 + 1.5, dz), KC.stone)
    add('oak', box(1.5, 2.3, 0.12), M(x, y + 1.2 + 1.15, dz + 0.24), C.greenDoor)
    add('stone', new THREE.TorusGeometry(0.88, 0.14, 4, 12, Math.PI), M(x, y + 1.2 + 2.3, dz + 0.25), KC.stone)
    add('window', new THREE.CircleGeometry(0.75, 10, 0, Math.PI), M(x, y + 1.2 + 2.3, dz + 0.26), KC.glassWarm)
    add('stone', box(3.2, 0.25, 1.4), M(x, y + 1.32, dz + 0.9), KC.stoneDark)
  }
  out.lights.push({ pos: [x + 1.5, y + 10.5, z + 13], color: 0xffb060, intensity: 60, distance: 24 })
  c.lamp(x - 5.4, y, z + 6.2)
  c.lamp(x + 5.4, y, z + 6.2)
  A.set('clocktower', new THREE.Vector3(40, y, -30.5), Math.PI)
  A.set('clocktower.door', new THREE.Vector3(x, y, z + 7.2), 0)
}

// ================================================================ THE KERNEL GUILD HALL (kthreadd, PID 2; lower terrace)
export function buildGuildHall(k) {
  const { c, A, out } = k
  const { add, sign } = c
  // the door faces the Theatre (north)
  const f = frame(0, U6, 36, Math.PI)
  engineHouse(c, f, 40, 16, 8.4, { roof: 'x', rh: 3.6, bays: 9, door: { x: 0, w: 3.0, h: 4.0 }, lit: 0.75, backWin: true })
  // ridge vents: the hall's boilers blow off steam
  for (const [vx, seed] of [[-11, 81], [11, 82]]) {
    add('iron', box(1.6, 1.3, 1.6), f(vx, 8.4 + 3.6 + 0.35, 0), C.ironGreen)
    add('slate', new THREE.ConeGeometry(1.4, 0.7, 4).rotateY(Math.PI / 4), f(vx, 8.4 + 3.6 + 1.35, 0), '#ffffff')
    const p = f.p(vx, 8.4 + 3.6 + 1.9, 0)
    out.puffs.push({ pos: p.toArray(), rate: 0.35, n: 9, rise: 7, size: 2.4, col: [0.72, 0.7, 0.68], a: 0.35, seed, wind: [1.5, 0, 1.2], kind: 'steam' })
  }
  // the hard hat '2' over the door, in brass
  add('brass', glyphGeo('2', 3.2, 0.5), f(-1.0, 9.0, 8.62), C.brass)
  add('brass', new THREE.SphereGeometry(2.2, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), f(0, 12.6, 7.0), C.brass)
  add('brass', cyl(2.9, 2.9, 0.16, 24), f(0, 12.62, 7.0, 0, 0, 0, 1, 1, 1), C.brass)
  add('brass', box(0.5, 0.5, 2.4), f(0, 14.8, 7.0), C.brass)
  add('stone', box(6.4, 0.5, 3.0), f(0, 12.3, 7.0), KC.stone)
  add('brick', box(6.0, 3.8, 2.4), f(0, 10.4, 7.4), KC.brickRed)
  sign(8.2, 0.95, [{ t: 'KERNEL GUILD HALL', f: FONTS.didot }, { t: 'kthreadd · PID 2 · kernel threads only', f: FONTS.gill }], { bg: C.enamelGreen, fg: C.gold, sizes: [52, 24], ppm: 180 }, f(-11.5, 7.6, 8.3))
  // job-ticket spikes (workqueues)
  for (let i = 0; i < 5; i++) {
    add('iron', cyl(0.03, 0.05, 1.6, 5), f(9 + i * 1.6, 0.8, 9.4), C.iron)
    c.plate(0.6, 0.4, (g, W, H) => paperSlip(g, W, H, () => {
      g.fillStyle = '#2a1a10'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      fit(g, ['kworker/0:1', 'kblockd', 'ksoftirqd/3', 'kswapd0', 'jbd2/nvme0'][i], W / 2, H / 2, W * 0.86, H * 0.32, FONTS.type, '700')
    }), f(9 + i * 1.6, 1.15, 9.42), { ppm: 220, back: false, both: true })
  }
  lantern(c, out, f.p(-2.4, 4.6, 8.35).x, U6 + 4.6, f.p(0, 0, 8.35).z, { ry: Math.PI })
  lantern(c, out, f.p(2.4, 4.6, 8.35).x, U6 + 4.6, f.p(0, 0, 8.35).z, { ry: Math.PI })
  A.set('guild.hall', new THREE.Vector3(0, U6, 26), 0)
}
