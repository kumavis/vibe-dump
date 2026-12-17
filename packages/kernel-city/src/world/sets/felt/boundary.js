// The boundary: the plateau's front is a channel-quilted plum wall closed along
// its top edge by a brass zipper. Nobody unzips it; the only ways down are the
// syscall buttonholes, felt gates with a stitched slit, each over a pair of
// grosgrain ribbons that a big four-hole button rides down (the lift car).
// Plus the story props clustered between the write and kill gates.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { V, M, Bins, Stitches, button, pin, labelPlane, feltBox } from './kit.js'

export const GATES = [
  { x: 30, num: '0', name: 'read', car: '#86B4D3' },
  { x: -22, num: '257', name: 'openat', car: '#93B184' },
  { x: 10, num: '1', name: 'write', car: '#E0A33A' },
  { x: 19, num: '62', name: 'kill', car: '#D98C8C' },
  { x: 46, num: '39', name: 'getpid', car: '#B9A3CF' },
]
export const GATE_Z = -23.2

export function buildBoundary(ctx) {
  const { B, S, A, C, HY, KY, root, anim } = ctx
  const ZF = -20
  // channel quilting
  const R = 0.75
  const h = HY - KY - 0.35
  for (let x = -63; x <= 63.01; x += R * 2) {
    const g = new THREE.CylinderGeometry(R, R, h, 10, 1, true, -Math.PI / 2, Math.PI)
    const k = 0.94 + 0.06 * Math.sin(x * 1.7)
    const c = new THREE.Color(C.wall).multiplyScalar(k)
    B.add('felt', g, { color: c, m: M(x, KY + h / 2, ZF) })
    if (x > -63) S.running(V(x - R, KY + 0.3, ZF + 0.06), V(x - R, HY - 0.6, ZF + 0.06), V(0, 0, 1), C.wallThread, { dash: 0.3, gap: 0.22, r: 0.035 })
  }
  // zipper: tapes and interlocking brass teeth along the top edge
  B.add('felt', new RoundedBoxGeometry(127, 0.14, 1.4, 1, 0.05), { color: C.zipTape, m: M(0, HY + 0.62, ZF - 0.85) })
  B.add('felt', new RoundedBoxGeometry(127, 1.3, 0.14, 1, 0.05), { color: C.zipTape, m: M(0, HY - 0.6, ZF + R + 0.08) })
  S.running(V(-63, HY + 0.7, ZF - 1.35), V(63, HY + 0.7, ZF - 1.35), V(0, 1, 0), C.cream, { dash: 0.3, gap: 0.16 })
  S.running(V(-63, HY - 1.1, ZF + R + 0.16), V(63, HY - 1.1, ZF + R + 0.16), V(0, 0, 1), C.cream, { dash: 0.3, gap: 0.16 })
  const tooth = new RoundedBoxGeometry(0.5, 0.42, 1.0, 1, 0.1)
  let i = 0
  for (let x = -62.4; x < 63; x += 0.56, i++) {
    const s = i % 2 ? 1 : -1
    B.add('metal', tooth, { color: C.brass, m: M(x, HY + 0.45 + s * 0.08, ZF + 0.45 - s * 0.1, 0, Math.PI / 4) })
  }
  // the slider, parked between the write and kill gates, its pull hanging down the wall
  const sx = 14.6
  B.add('metal', new RoundedBoxGeometry(2.3, 1.3, 1.9, 2, 0.3), { color: C.brass, m: M(sx, HY + 0.6, ZF + 0.45, 0, Math.PI / 4) })
  B.add('metal', new RoundedBoxGeometry(0.5, 0.5, 0.9, 2, 0.15), { color: '#B08A3A', m: M(sx, HY + 0.0, ZF + 1.25) })
  B.add('metal', new RoundedBoxGeometry(1.05, 2.9, 0.2, 2, 0.09), { color: C.brass, m: M(sx, HY - 1.5, ZF + 1.4, 0, -0.08) })
  B.add('felt', new RoundedBoxGeometry(0.46, 0.8, 0.26, 1, 0.07), { color: C.wall, m: M(sx, HY - 2.3, ZF + 1.42, 0, -0.08) })
  // privilege tag on the pull (the accent)
  const tag = A.stitch('RING 0\nBELOW', { fg: '#F7F0E2', bg: C.red, rows: 9, cell: 10, pad: 2 })
  for (const dx of [-0.12, 0.12]) S.seg(V(sx + dx, HY - 2.9, ZF + 1.5), V(sx + dx * 2 + 0.08, HY - 3.6, ZF + 1.52), V(0, 0, 1), C.cream, 0.035)
  const tw = 1.7
  B.add('felt', new RoundedBoxGeometry(tw + 0.12, tw / tag.aspect + 0.16, 0.1, 1, 0.04), { color: C.red, m: M(sx + 0.15, HY - 3.6 - tw / tag.aspect / 2, ZF + 1.55, 0, 0, 0.06) })
  labelPlane(B, tag, M(sx + 0.15, HY - 3.6 - tw / tag.aspect / 2, ZF + 1.62, 0, 0, 0.06), tw)

  // ------------------------------------------------ gates and lifts
  const y0 = HY + 0.62
  ctx.cars = []
  for (const g of GATES) {
    gate(ctx, g, y0)
    // ribbons down the wall
    for (const s of [-1, 1]) {
      const rx = g.x + s * 1.0
      B.add('felt', new RoundedBoxGeometry(0.46, HY - KY + 0.2, 0.07, 1, 0.03), { color: C.ribbon, m: M(rx, (HY + KY) / 2 - 0.1, ZF + R + 0.1) })
      S.running(V(rx - 0.17, KY + 0.2, ZF + R + 0.15), V(rx - 0.17, HY - 0.2, ZF + R + 0.15), V(0, 0, 1), C.cream, { dash: 0.2, gap: 0.12, r: 0.025 })
      S.running(V(rx + 0.17, KY + 0.2, ZF + R + 0.15), V(rx + 0.17, HY - 0.2, ZF + R + 0.15), V(0, 0, 1), C.cream, { dash: 0.2, gap: 0.12, r: 0.025 })
    }
    // landing step at the foot, number embroidered
    feltBox(B, S, { x: g.x, y: KY + 0.2, z: -17.6, w: 3.4, h: 0.7, d: 2.2, color: C.kSlate, thread: C.cream, step: 0.3, r: 0.12 })
    const reg = A.stitch(`${g.num} ${g.name}`, { fg: '#F4ECDA', bg: '#2B3A5E', rows: 10, cell: 8, pad: 2 })
    const w = Math.min(3.0, 0.5 * reg.aspect)
    labelPlane(B, reg, M(g.x, KY + 0.55, -16.47), w)
    // the car: a big button on a thread, riding the ribbons
    const cb = new Bins()
    const cs = new Stitches()
    button(cb, cs, M(0, 0, 0, 0, -Math.PI / 2), { r: 1.15, t: 0.32, color: g.car, bin: 'button', thread: '#3A2F2A' })
    const grp = new THREE.Group()
    cb.build(ctx.mats, grp)
    const st = cs.build(ctx.mats.thread)
    grp.add(st)
    grp.position.set(g.x, KY + 1, ZF + R + 1.35)
    root.add(grp)
    const phase = g.x * 0.37
    anim.push((t) => {
      const u = 0.5 - 0.5 * Math.cos(t * 0.45 + phase)
      grp.position.y = KY + 0.6 + (HY - KY - 1.5) * u
    })
  }

  props(ctx, y0)
}

function gate(ctx, g, y0) {
  const { B, S, A, C } = ctx
  const z = GATE_Z
  const ow = 1.7 // opening width
  const oh = 3.3
  const pw = 1.0
  const lh = 1.35
  const d = 0.7
  const col = C.gate
  for (const s of [-1, 1]) B.add('felt', new RoundedBoxGeometry(pw, oh + lh, d, 2, 0.16), { color: col, m: M(g.x + s * (ow / 2 + pw / 2), y0 + (oh + lh) / 2, z) })
  B.add('felt', new RoundedBoxGeometry(ow + pw * 2, lh, d, 2, 0.16), { color: col, m: M(g.x, y0 + oh + lh / 2, z) })
  // buttonhole stitch around the slit, both faces
  for (const f of [-1, 1]) {
    const zf = z + f * (d / 2 + 0.02)
    const n = V(0, 0, f)
    const path = []
    const rx = ow / 2
    // rounded-top slit outline
    for (let y = 0.15; y < oh - rx; y += 0.075) path.push([V(g.x - rx, y0 + y, zf), V(-1, 0, 0)])
    for (let a = Math.PI; a >= 0; a -= 0.075 / rx) path.push([V(g.x + Math.cos(a) * rx, y0 + oh - rx + Math.sin(a) * rx, zf), V(Math.cos(a), Math.sin(a), 0)])
    for (let y = oh - rx; y > 0.15; y -= 0.075) path.push([V(g.x + rx, y0 + y, zf), V(1, 0, 0)])
    for (const [p, out] of path) S.seg(p, p.clone().addScaledVector(out, 0.26), n, C.gateThread, 0.034)
    // bar tack at the foot
    for (let k = 0; k < 6; k++) S.seg(V(g.x - rx - 0.2, y0 + 0.12 + k * 0.05, zf), V(g.x + rx + 0.2, y0 + 0.12 + k * 0.05, zf), n, C.gateThread, 0.03)
    // number + name on the lintel
    const reg = A.stitch(`${g.num}  ${g.name}`, { fg: '#2B3A5E', bg: C.aida, rows: 10, cell: 9, pad: 2, border: '#2B3A5E' })
    const w = Math.min(ow + pw * 2 - 0.3, (lh - 0.3) * reg.aspect)
    labelPlane(B, reg, M(g.x, y0 + oh + lh / 2, z + f * (d / 2 + 0.03), f < 0 ? Math.PI : 0), w)
  }
}

// ------------------------------------------------ the props cluster (between write and kill), facing south
function props(ctx, y0) {
  const { B, S, A, C } = ctx
  const z = GATE_Z
  const face = z + 0.35 + 0.03 // gate posts' south faces
  // fd 3 swing tag on the yarn, just before the buttonhole
  {
    const reg = A.stitch('fd 3', { fg: '#7A1F4A', bg: '#FBE3EE', rows: 12, cell: 6, pad: 1, border: '#7A1F4A' })
    const m = M(10.02, y0 + 2.1, z - 1.2, 0.5, 0, -0.1)
    B.add('felt', new RoundedBoxGeometry(0.5, 0.5 / reg.aspect + 0.05, 0.04, 1, 0.015), { color: '#FBE3EE', m })
    labelPlane(B, reg, m.clone().multiply(M(0, 0, 0.025)), 0.46)
    labelPlane(B, reg, m.clone().multiply(M(0, 0, -0.025, Math.PI)), 0.46)
    S.seg(V(10.0, y0 + 2.62, z - 1.2), V(10.02, y0 + 2.2, z - 1.2), V(0, 0, 1), '#7A1F4A', 0.018)
  }
  // syscall ticket machine in front of the kill gate's west post
  {
    const x = 17.55
    const zz = -21.9
    const m = M(x, y0 + 1.25, zz)
    B.add('felt', new RoundedBoxGeometry(0.85, 1.0, 0.55, 2, 0.12), { color: C.mustard, m })
    S.running(V(x - 0.36, y0 + 1.7, zz + 0.29), V(x + 0.36, y0 + 1.7, zz + 0.29), V(0, 0, 1), C.cream, { dash: 0.08, gap: 0.05, r: 0.018 })
    B.add('wood', new THREE.CylinderGeometry(0.07, 0.09, 0.8, 6).translate(0, 0.4, 0), { color: C.needle, m: M(x, y0, zz) })
    const reg = A.stitch('62 kill\n1312 HUP', { fg: '#2B3A5E', bg: '#F4ECDA', rows: 11, cell: 5, pad: 2, border: C.mustard })
    const w = 0.66
    const tm = M(x, y0 + 1.5, zz + 0.42, 0, -1.0)
    B.add('felt', new RoundedBoxGeometry(w + 0.06, w / reg.aspect + 0.06, 0.03, 1, 0.01), { color: '#F4ECDA', m: tm })
    labelPlane(B, reg, tm.clone().multiply(M(0, 0, 0.02)), w)
    const lab = A.stitch('TICKETS', { fg: '#F4ECDA', bg: '#2B3A5E', rows: 11, cell: 5, pad: 1 })
    labelPlane(B, lab, M(x, y0 + 1.1, zz + 0.29), 0.62)
  }
  // the SIGHUP telegram on a craft-stick lectern
  {
    const x = 16.19
    const zz = -25.19
    for (const s of [-1, 1]) B.add('wood', new RoundedBoxGeometry(0.08, 1.15, 0.08, 1, 0.02), { color: C.wood, m: M(x + s * 0.32, y0 + 0.575, zz, -0.15, 0, s * 0.08) })
    const top = M(x, y0 + 1.18, zz, -0.15, -0.55)
    B.add('wood', new RoundedBoxGeometry(1.0, 0.68, 0.06, 1, 0.02), { color: C.wood, m: top })
    const env = top.clone().multiply(M(0, 0.02, 0.06, 0, 0, -0.05))
    B.add('felt', new RoundedBoxGeometry(0.84, 0.55, 0.05, 1, 0.02), { color: '#F1E3C4', m: env })
    const sh = new THREE.Shape()
    sh.moveTo(-0.42, 0.275)
    sh.lineTo(0.42, 0.275)
    sh.lineTo(0, -0.03)
    sh.closePath()
    B.add('felt', new THREE.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: false }), { color: '#E6D2A8', m: env.clone().multiply(M(0, 0, 0.03)) })
    button(B, S, env.clone().multiply(M(0, 0.0, 0.075)), { r: 0.085, t: 0.04, color: C.navyRoof, thread: C.cream })
    const reg = A.stitch('SIGHUP', { fg: '#2B3A5E', bg: '#F1E3C4', rows: 12, cell: 5, pad: 1 })
    labelPlane(B, reg, env.clone().multiply(M(0, -0.165, 0.035)), 0.52)
    const to = A.stitch('to 1312', { fg: '#7A4E7A', bg: '#F1E3C4', rows: 11, cell: 5, pad: 1 })
    labelPlane(B, to, env.clone().multiply(M(0.22, 0.18, 0.065)), 0.28)
  }
  // df gauge: a retractable tape measure on a post, its tape pulled out to 31G; the errno tag tied under it
  {
    const G = M(12.9, y0, -24.2, 0.8)
    const at = (x, y, z, ry = 0, rx = 0, rz = 0) => G.clone().multiply(M(x, y, z, ry, rx, rz))
    B.add('wood', new THREE.CylinderGeometry(0.07, 0.09, 1.2, 6).translate(0, 0.6, 0), { color: C.needle, m: at(0, 0, 0) })
    B.add('felt', new THREE.CylinderGeometry(0.38, 0.38, 0.24, 24).rotateX(Math.PI / 2), { color: C.mustard, m: at(0, 1.45, 0) })
    B.add('felt', new THREE.CylinderGeometry(0.27, 0.27, 0.05, 24).rotateX(Math.PI / 2), { color: '#F4ECDA', m: at(0, 1.45, 0.12) })
    const lab = A.stitch('df /', { fg: '#2B3A5E', bg: '#F4ECDA', rows: 12, cell: 5, pad: 1 })
    labelPlane(B, lab, at(0, 1.45, 0.15), 0.44)
    const L = 0.62
    const reg = A.draw(400, 60, (g, W, H) => {
      g.fillStyle = '#EFD36A'
      g.fillRect(0, 0, W, H)
      g.fillStyle = '#2B2B3A'
      for (let i = 0; i <= 40; i++) g.fillRect(12 + i * 9.6, 0, 1.6, i % 10 === 0 ? 26 : i % 5 === 0 ? 18 : 11)
      g.font = 'bold 26px "Verdana", Arial, sans-serif'
      g.textBaseline = 'bottom'
      for (let k = 0; k < 4; k++) {
        const n = 31 - k
        g.fillStyle = n === 31 ? '#D2232A' : '#2B2B3A'
        g.fillText(`${n}G`, 16 + k * 96, H - 4)
      }
      g.fillStyle = '#D2232A'
      g.fillRect(0, 0, 10, H)
    })
    const tg = new THREE.PlaneGeometry(L, L / reg.aspect)
    const uv = tg.attributes.uv
    for (let k = 0; k < uv.count; k++) uv.setXY(k, reg.uv[0] + uv.getX(k) * (reg.uv[2] - reg.uv[0]), reg.uv[1] + uv.getY(k) * (reg.uv[3] - reg.uv[1]))
    const ex = -0.38 - L
    B.add('labels', tg, { m: at(-0.38 - L / 2 + 0.02, 1.36, 0.02), keepUV: true })
    B.add('metal', new RoundedBoxGeometry(0.05, 0.3, 0.12, 1, 0.02), { color: '#C9CDD2', m: at(ex, 1.36, 0) })
    const pct = A.stitch('100%', { fg: '#F7F0E2', bg: C.red, rows: 12, cell: 5, pad: 1 })
    labelPlane(B, pct, at(ex + 0.05, 1.74, 0.02, 0, 0, 0.05), 0.42)
    S.seg(V(ex, 1.5, 0.03).applyMatrix4(G), V(ex + 0.03, 1.66, 0.03).applyMatrix4(G), V(0, 0, 1).transformDirection(G), C.cream, 0.02)
    // errno tag on a string under the case
    const er = A.stitch('-28\nENOSPC', { fg: C.red, bg: '#EAD9B4', rows: 13, cell: 6, pad: 2, border: C.red })
    const w = 0.62
    const h = w / er.aspect
    const tm = at(0.05, 0.62, 0.14, 0, 0, -0.08)
    B.add('felt', new RoundedBoxGeometry(w + 0.08, h + 0.08, 0.04, 1, 0.015), { color: '#E5D2A8', m: tm })
    labelPlane(B, er, tm.clone().multiply(M(0, 0, 0.025)), w)
    S.seg(V(0.0, 1.06, 0.1).applyMatrix4(G), V(0.02, 0.62 + h / 2, 0.15).applyMatrix4(G), V(0, 0, 1).transformDirection(G), C.cream, 0.018)
  }
  // a pincushion on a stool, pins standing in it
  {
    const x = 15.65
    const zz = -28.3
    B.add('wood', new THREE.CylinderGeometry(0.55, 0.6, 0.6, 18).translate(0, 0.3, 0), { color: C.wood, m: M(x, y0, zz) })
    const cg = new THREE.SphereGeometry(0.62, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2)
    B.add('felt', cg, { color: C.sage, m: M(x, y0 + 0.6, zz, 0, 0, 0, 1, 0.75, 1) })
    for (let k = 0; k < 7; k++) {
      const a = k * 2.4
      const tilt = 0.25 + (k % 3) * 0.12
      pin(B, M(x + Math.cos(a) * 0.3, y0 + 0.9, zz + Math.sin(a) * 0.3).multiply(M(0, 0, 0, a, tilt, 0)), { len: 0.9, head: 0.08, headColor: [C.mustard, C.sky, C.cream, C.lilac][k % 4] })
    }
  }
}
