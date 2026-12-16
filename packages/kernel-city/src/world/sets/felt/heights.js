// User space: a quilted plateau with a felt high street. One stuffed felt
// house per process, PID embroidered on the door; button lamps on knitting
// needles, pompom trees, a craft-stick bench, a cross-stitched street sign.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { V, M, feltBox, gableRoof, windowOn, button, pompom, feltText, labelPlane, patchGeo } from './kit.js'
import { mulberry } from './tex.js'

export function buildHeights(ctx) {
  const { B, S, A, PR, C, HY, KY } = ctx
  const r = mulberry(77)
  const X0 = -64
  const X1 = 64
  const Z0 = -82
  const Z1 = -20

  // the plateau: a stuffed block, plum sides
  feltBox(B, S, { x: 0, y: KY - 0.2, z: (Z0 + Z1) / 2, w: X1 - X0, h: HY - KY + 0.2, d: Z1 - Z0, color: C.wall, r: 0.7, thread: C.cream, step: 0.5 })

  // quilt on top (light prints)
  const light = [0, 1, 2, 3, 4, 5, 6, 7]
  const nx = 25
  const nz = 12
  const pw = (X1 - X0 - 1) / nx
  const pd = (Z1 - Z0 - 1) / nz
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < nz; j++) {
      const t = light[Math.floor(r() * light.length)]
      const x = X0 + 0.5 + pw * (i + 0.5)
      const z = Z0 + 0.5 + pd * (j + 0.5)
      if (z > -49 && z < -27) continue // under street / pavements / lawns get their own
      B.add('prints', patchGeo(pw, pd, 0.4, PR.uv(t)), { m: M(x, HY, z), keepUV: true })
    }
  for (let i = 1; i < nx; i++) {
    const x = X0 + 0.5 + pw * i
    S.running(V(x, HY + 0.03, Z0 + 1), V(x, HY + 0.03, -49), V(0, 1, 0), C.seam, { dash: 0.42, gap: 0.3, r: 0.04 })
  }
  for (let j = 1; j < nz; j++) {
    const z = Z0 + 0.5 + pd * j
    if (z > -49 && z < -27) continue
    S.running(V(X0 + 1, HY + 0.03, z), V(X1 - 1, HY + 0.03, z), V(0, 1, 0), C.seam, { dash: 0.42, gap: 0.3, r: 0.04 })
  }

  // street (felt) + pavements; lawns between street and promenade
  const strip = (z0, z1, top, color, thread, bin = 'felt') => {
    B.add(bin, new RoundedBoxGeometry(X1 - X0 - 1.2, top, z1 - z0, 2, 0.12), { color, m: M(0, HY + top / 2 - 0.05, (z0 + z1) / 2) })
    if (thread) {
      S.running(V(X0 + 1, HY + top, z0 + 0.35), V(X1 - 1, HY + top, z0 + 0.35), V(0, 1, 0), thread, { dash: 0.3, gap: 0.18 })
      S.running(V(X0 + 1, HY + top, z1 - 0.35), V(X1 - 1, HY + top, z1 - 0.35), V(0, 1, 0), thread, { dash: 0.3, gap: 0.18 })
    }
  }
  strip(-49.5, -45, 0.62, C.pave, C.seam)
  strip(-45, -37.5, 0.45, C.street, null)
  strip(-37.5, -35.5, 0.62, C.pave, C.seam)
  strip(-27.5, -20.6, 0.62, C.pave, C.seam)
  // quilted paving on the promenade: a stitched grid
  for (let x = X0 + 2; x < X1 - 1; x += 2.4) S.running(V(x, HY + 0.63, -27.0), V(x, HY + 0.63, -21.1), V(0, 1, 0), C.paveSeam, { dash: 0.22, gap: 0.16, r: 0.03 })
  for (const z of [-25.0, -22.9]) S.running(V(X0 + 1.2, HY + 0.63, z), V(X1 - 1.2, HY + 0.63, z), V(0, 1, 0), C.paveSeam, { dash: 0.22, gap: 0.16, r: 0.03 })
  // street centre line: big white running stitch
  S.running(V(X0 + 2, HY + 0.47, -41.25), V(X1 - 2, HY + 0.47, -41.25), V(0, 1, 0), C.cream, { dash: 1.4, gap: 0.9, r: 0.1 })
  // lawns: green gingham and sprig patches
  for (let i = 0; i < 16; i++) {
    const x = X0 + 0.6 + (i + 0.5) * ((X1 - X0 - 1.2) / 16)
    B.add('prints', patchGeo((X1 - X0 - 1.2) / 16, 7.8, 0.35, PR.uv(i % 3 === 1 ? 5 : i % 2 ? 0 : 4)), { m: M(x, HY, -31.5), keepUV: true })
    if (i) S.running(V(X0 + 0.6 + i * ((X1 - X0 - 1.2) / 16), HY + 0.03, -35.3), V(X0 + 0.6 + i * ((X1 - X0 - 1.2) / 16), HY + 0.03, -27.7), V(0, 1, 0), C.seam, { dash: 0.4, gap: 0.28 })
  }

  // ------------------------------------------------ houses
  const doorAt = (F, x, color, num, { knob = C.brass, base = 0.62 } = {}) => {
    const B = ctx.LB || ctx.B
    const S = ctx.LS || ctx.S
    B.add('felt', new RoundedBoxGeometry(1.3, 2.35, 0.2, 2, 0.08), { color, m: F.m(x, 1.175 + base, 0.04) })
    S.running(F.p(x - 0.5, base + 0.13, 0.15), F.p(x - 0.5, base + 2.23, 0.15), F.n, C.cream, { dash: 0.18, gap: 0.1, r: 0.026 })
    S.running(F.p(x + 0.5, base + 0.13, 0.15), F.p(x + 0.5, base + 2.23, 0.15), F.n, C.cream, { dash: 0.18, gap: 0.1, r: 0.026 })
    button(B, S, F.m(x + 0.42, base + 1.13, 0.16), { r: 0.1, t: 0.06, color: knob, bin: 'metal', holes: false })
    if (num) {
      const reg = A.stitch(num, { fg: '#2B2B3A', bg: C.aida, rows: 12, cell: 6, pad: 2 })
      B.add('felt', new RoundedBoxGeometry(1.05, 1.05 / reg.aspect + 0.12, 0.08, 1, 0.03), { color: C.cream, m: F.m(x, base + 2.63, 0.03) })
      labelPlane(B, reg, F.m(x, base + 2.63, 0.09), 0.95)
    }
  }
  const plaque = (F, x, y, text, w, opts = {}) => {
    const B = ctx.LB || ctx.B
    const reg = A.stitch(text, { fg: opts.fg || '#2B2B3A', bg: opts.bg || C.aida, rows: opts.rows || 12, cell: opts.cell || 8, pad: 3, border: opts.border, fg2: opts.fg2 })
    const h = w / reg.aspect
    B.add('felt', new RoundedBoxGeometry(w + 0.24, h + 0.24, 0.12, 1, 0.05), { color: opts.back || C.cream, m: F.m(x, y, 0.04) })
    labelPlane(B, reg, F.m(x, y, 0.115), w)
    return h
  }
  ctx.plaque = plaque
  ctx.doorAt = doorAt

  const FRONT = -49.5
  const house = (o) => {
    const { x, w, d, h, color, roof, name, pid, storeys = 2, kind = 'gable', glass = C.glass } = o
    const z = FRONT - d / 2
    const f = feltBox(B, S, { x, y: HY, z, w, h, d, color, thread: o.thread || C.cream })
    const F = f.front
    const sh = h / storeys
    for (let s = 0; s < storeys; s++) {
      const y = s * sh + (s === 0 ? 1.0 : 0.9)
      const n = Math.max(2, Math.floor(w / 3.2))
      for (let i = 0; i < n; i++) {
        const xx = -w / 2 + (w / n) * (i + 0.5)
        if (Math.abs(xx - (o.doorX || 0)) < 1.9) continue
        windowOn(B, S, F, xx, y, 1.2, Math.min(1.7, sh - 1.4), { glass, blinds: o.blinds, frame: o.frame || C.cream })
      }
      for (const side of ['east', 'west']) {
        const E = f[side]
        windowOn(B, S, E, 0, y, 1.1, Math.min(1.5, sh - 1.5), { glass, frame: o.frame || C.cream })
      }
    }
    doorAt(F, o.doorX || 0, o.door || C.plum, pid)
    if (kind === 'gable') gableRoof(B, S, { x, y: HY + h, z, w, d, pitch: o.pitch || 2.6, color: roof, wall: color })
    else {
      // flat roof with a felt parapet
      B.add('felt', new RoundedBoxGeometry(w + 0.5, 0.6, d + 0.5, 2, 0.2), { color: roof, m: M(x, HY + h + 0.2, z) })
      S.running(V(x - w / 2, HY + h + 0.52, z + d / 2 + 0.26), V(x + w / 2, HY + h + 0.52, z + d / 2 + 0.26), V(0, 0, 1), C.cream)
    }
    if (name) plaque(F, o.doorX || 0, sh + 1.7, name, Math.min(3.6, w * 0.42), { rows: 9, cell: 10 })
    return f
  }

  // back row (no labels): skyline depth
  const back = [
    { x: -52, w: 9, d: 8, h: 7, color: C.sage, roof: C.rust },
    { x: -38, w: 8, d: 7, h: 9, color: C.blush, roof: C.plumRoof },
    { x: 34, w: 10, d: 8, h: 8, color: C.sky, roof: C.mustard },
    { x: 50, w: 8, d: 8, h: 6.5, color: C.lilac, roof: C.rust },
  ]
  for (const b of back) {
    const z = -66 - b.d / 2
    feltBox(B, S, { x: b.x, y: HY, z, w: b.w, h: b.h, d: b.d, color: b.color, step: 0.5 })
    const F = { p: (xx, yy, off = 0) => V(b.x + xx, HY + yy, z + b.d / 2 + off), n: V(0, 0, 1) }
    F.m = (xx, yy, off = 0) => new THREE.Matrix4().setPosition(F.p(xx, yy, off))
    for (let i = -1; i <= 1; i += 2) windowOn(B, S, F, i * b.w * 0.25, b.h * 0.45, 1.1, 1.4, { glass: C.glass })
    gableRoof(B, S, { x: b.x, y: HY + b.h, z, w: b.w, d: b.d, pitch: 2.4, color: b.roof, wall: b.color })
  }

  // init (PID 1): the manor on its mound at the back
  B.add('felt', new THREE.SphereGeometry(14, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.2, 0.22, 0.7), { color: C.moss, m: M(-6, HY, -71) })
  const initF = feltBox(B, S, { x: -6, y: HY + 2.6, z: -72, w: 16, h: 8, d: 7, color: C.cream, thread: C.seamDark })
  for (let i = -2; i <= 2; i++) if (i) windowOn(B, S, initF.front, i * 3.1, 4.4, 1.2, 1.6, { glass: C.glass })
  doorAt(initF.front, 0, C.sage, '1')
  gableRoof(B, S, { x: -6, y: HY + 10.6, z: -72, w: 16, d: 7, pitch: 3, color: C.sky, wall: C.cream })
  B.add('felt', feltText('1', 2.6, 0.5), { color: C.mustard, m: M(-6, HY + 13.4, -72 + 0.2) })

  // the street
  const dee = house({ x: 24, w: 12, d: 10, h: 8.6, color: C.sky, roof: C.navyRoof, kind: 'flat', pid: '2048', door: C.mustard, blinds: true, glass: '#E9D9A8', name: 'bash  ·  2048', storeys: 2, doorX: -3 })
  // Dee's projecting "$" blade sign
  const bf = dee.front
  B.add('felt', new RoundedBoxGeometry(0.25, 3.4, 2.6, 2, 0.1), { color: C.mustard, m: bf.m(4.6, 5.6, 1.4) })
  for (const s of [-1, 1]) B.add('felt', feltText('$', 2.0, 0.18).rotateY((s * Math.PI) / 2), { color: C.navyRoof, m: bf.m(4.6 + s * 0.14, 4.9, 1.45) })
  B.add('wood', new THREE.CylinderGeometry(0.06, 0.06, 1.4, 6).rotateX(Math.PI / 2), { color: C.wood, m: bf.m(4.6, 7.4, 0.7) })

  house({ x: -50, w: 9, d: 9, h: 8, color: C.sage, roof: C.rust, pid: '2101', door: C.rust, name: 'vim · 2101' })
  house({ x: -18, w: 8, d: 8, h: 6.6, color: C.lilac, roof: C.mustard, pid: '611', door: C.sage, name: 'cron · 611', storeys: 2, pitch: 2.2 })
  const gab = house({ x: 4, w: 13, d: 10, h: 10.5, color: C.mustard, roof: C.rust, pid: '1312', door: C.rust, storeys: 3, name: 'gabbyd · 1312', doorX: -3.2, frame: C.cream, thread: C.cream })
  house({ x: -34, w: 9, d: 9, h: 12, color: C.rose, roof: C.plumRoof, pid: '902', door: C.navyRoof, storeys: 3, name: 'sshd · 902', pitch: 3.2 })
  house({ x: 41, w: 10, d: 9, h: 7.4, color: C.blush, roof: C.sage, pid: '402', door: C.plum, name: 'udevd · 402' })
  house({ x: 56, w: 9, d: 8, h: 6.2, color: C.sage, roof: C.mustard, pid: '977', door: C.rust, name: 'agetty · 977', pitch: 2 })

  // gabbyd: chimney, and the open diary hung as a shop sign
  const gf = gab.front
  B.add('felt', new RoundedBoxGeometry(1.6, 4.2, 1.6, 2, 0.2), { color: C.rust, m: M(8.5, HY + 12.2, -54) })
  ctx.chimneyTop = V(8.5, HY + 14.3, -54)
  // diary: two felt pages on a bracket
  const dm = gf.m(-6.6, 6.3, 1.5)
  B.add('wood', new THREE.CylinderGeometry(0.07, 0.07, 1.8, 6).rotateX(Math.PI / 2), { color: C.wood, m: gf.m(-6.0, 7.6, 0.8) })
  const book = (s) => {
    const pg = new RoundedBoxGeometry(1.5, 2.0, 0.12, 1, 0.04)
    B.add('felt', pg, { color: C.paper, m: dm.clone().multiply(M(s * 0.74, 0, 0, s * 0.2 + Math.PI / 2)) })
    B.add('felt', new RoundedBoxGeometry(1.62, 2.12, 0.08, 1, 0.03), { color: C.rust, m: dm.clone().multiply(M(s * 0.76, 0, 0, s * 0.2 + Math.PI / 2)).multiply(M(0, 0, -0.08 * s)) })
  }
  book(-1)
  book(1)
  ctx.diary = { m: dm }
  const diaryLines = A.stitch('Dear diary,\nstill writing\nto fd 3 :)', { fg: '#5A3A6A', bg: C.paper, rows: 11, cell: 5, pad: 1 })
  for (const s of [-1, 1]) labelPlane(B, diaryLines, dm.clone().multiply(M(s * 0.74, 0, 0, s * 0.2 + Math.PI / 2)).multiply(M(0, 0.1, s * 0.07, s > 0 ? 0 : Math.PI)), 1.3)
  // yarn ball on gabbyd's sill (fd 3 starts here)
  ctx.yarnStart = gf.p(3.2, 7.75, 0.6)
  pompom(B, gf.m(3.2, 7.55, 0.55), 0.55, C.pink, 3)
  B.add('felt', new RoundedBoxGeometry(2.2, 0.2, 0.9, 1, 0.06), { color: C.cream, m: gf.m(3.2, 7.0, 0.35) })
  // fd 1 (stdout): a smaller cream ball beside it
  pompom(B, gf.m(2.35, 7.42, 0.5), 0.36, C.cream, 5)
  ctx.fd1Start = gf.p(2.35, 7.5, 0.6)
  // Dee's fds 0, 1, 2: three little balls on her upstairs sill
  B.add('felt', new RoundedBoxGeometry(2.0, 0.2, 0.8, 1, 0.06), { color: C.cream, m: bf.m(0, 4.95, 0.3) })
  ctx.deeFds = [C.cream, C.sky, C.sage].map((col, i) => {
    pompom(B, bf.m(-0.6 + i * 0.6, 5.3, 0.45), 0.27, col, 7 + i)
    return bf.p(-0.6 + i * 0.6, 5.35, 0.5)
  })

  // ------------------------------------------------ street furniture
  // button lamps on knitting needles along the south pavement
  for (const x of [-56, -40, -24, -8, 8, 22, 36, 52]) lamp(ctx, x, -36.5)
  // pompom trees on the lawns
  const trees = [[-58, -31], [-46, -30], [-30, -32], [-12, -30.5], [0, -32], [33, -31.2], [46, -30], [60, -32]]
  trees.forEach(([x, z], i) => tree(ctx, x, z, i))
  // bench
  bench(ctx, -2, -33.4)
  bench(ctx, 41, -33.6)
  // street sign at the corner
  streetSign(ctx, 15, -36.6)
  // gates (syscall buttonholes) are built by the boundary module
}

function lamp(ctx, x, z) {
  const { B, S, C, HY } = ctx
  const y0 = HY + 0.62
  const post = new THREE.CylinderGeometry(0.1, 0.14, 4.6, 8)
  post.translate(0, 2.3, 0)
  B.add('wood', post, { color: C.needle, m: M(x, y0, z) })
  B.add('wood', new THREE.SphereGeometry(0.24, 10, 8), { color: C.needle, m: M(x, y0 + 4.65, z) })
  // arm toward street
  B.add('wood', new THREE.CylinderGeometry(0.05, 0.05, 1.3, 6).rotateX(Math.PI / 2), { color: C.needle, m: M(x, y0 + 4.3, z - 0.6) })
  // the button lantern: glowing disc hung on thread
  S.seg(V(x, y0 + 4.25, z - 1.15), V(x, y0 + 3.75, z - 1.15), V(0, 0, 1), C.seamDark, 0.025)
  button(B, S, M(x, y0 + 3.3, z - 1.15), { r: 0.46, t: 0.18, color: '#FFE7A8', bin: 'glow', k: 2.2, thread: '#8A5A2A' })
  B.add('felt', new THREE.ConeGeometry(0.62, 0.45, 14, 1, true), { color: C.sage, m: M(x, y0 + 3.98, z - 1.15) })
}

function tree(ctx, x, z, i) {
  const { B, C, HY } = ctx
  const y0 = HY + 0.3
  const h = 3.2 + (i % 3) * 0.7
  B.add('wood', new THREE.CylinderGeometry(0.16, 0.22, h, 7).translate(0, h / 2, 0), { color: C.wood, m: M(x, y0, z) })
  const greens = [C.moss, C.sage, C.olive]
  pompom(B, M(x, y0 + h + 0.8, z), 1.7, greens[i % 3], i * 1.3)
  pompom(B, M(x + 0.9, y0 + h + 0.0, z + 0.4), 1.15, greens[(i + 1) % 3], i * 2.1)
  pompom(B, M(x - 0.8, y0 + h + 0.3, z - 0.5), 1.05, greens[(i + 2) % 3], i * 0.7)
}

function bench(ctx, x, z) {
  const { B, S, C, HY } = ctx
  const y0 = HY + 0.3
  for (const s of [-1, 1]) {
    B.add('wood', new RoundedBoxGeometry(0.16, 0.5, 0.6, 1, 0.05), { color: C.wood, m: M(x + s * 0.85, y0 + 0.25, z) })
  }
  for (let k = 0; k < 3; k++) B.add('wood', new RoundedBoxGeometry(2.1, 0.06, 0.19, 1, 0.03), { color: C.wood, m: M(x, y0 + 0.52, z - 0.21 + k * 0.21) })
  B.add('wood', new RoundedBoxGeometry(2.1, 0.19, 0.06, 1, 0.03), { color: C.wood, m: M(x, y0 + 0.9, z - 0.3) })
  B.add('wood', new RoundedBoxGeometry(2.1, 0.19, 0.06, 1, 0.03), { color: C.wood, m: M(x, y0 + 1.15, z - 0.3) })
  B.add('felt', new RoundedBoxGeometry(1.8, 0.12, 0.55, 2, 0.05), { color: C.rose, m: M(x, y0 + 0.6, z) })
  S.running(V(x - 0.8, y0 + 0.67, z + 0.2), V(x + 0.8, y0 + 0.67, z + 0.2), V(0, 1, 0), C.cream, { dash: 0.12, gap: 0.08, r: 0.02 })
}

function streetSign(ctx, x, z) {
  const { B, A, C, HY } = ctx
  const y0 = HY + 0.62
  B.add('wood', new THREE.CylinderGeometry(0.08, 0.1, 3.6, 8).translate(0, 1.8, 0), { color: C.needle, m: M(x, y0, z) })
  const a = A.stitch('Daemon Row', { fg: '#F4ECDA', bg: '#2F5D6B', rows: 9, cell: 10, pad: 2, border: '#F4ECDA' })
  const b = A.stitch('/var/log', { fg: '#2B2B3A', bg: '#E8C25A', rows: 9, cell: 10, pad: 2, border: '#2B2B3A' })
  const w = 1.9
  for (const [reg, y, ry] of [[a, 3.2, 0], [b, 2.75, Math.PI / 2]]) {
    const h = w / reg.aspect
    const m = M(x, y0 + y, z, ry).multiply(M(w / 2 + 0.05, 0, 0))
    B.add('felt', new RoundedBoxGeometry(w + 0.1, h + 0.1, 0.1, 1, 0.04), { color: C.cream, m })
    labelPlane(B, reg, m.clone().multiply(M(0, 0, 0.056)), w)
    labelPlane(B, reg, m.clone().multiply(M(0, 0, -0.056, Math.PI)), w)
  }
}
