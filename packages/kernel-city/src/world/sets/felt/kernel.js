// Kernel: a darker wool quilt at the foot of the wall. The VFS is a tufted
// pincushion rotunda crowned by a stuffed "/", its dentries pins with path
// pennants; Pip's /proc kiosk is a felt advent wall of PID pockets; the Inode
// Yard is rows of little felt houses with cross-stitched plaques; the ring
// buffer is a closed loop of ribbon threaded through an embroidery hoop.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { V, M, Bins, Stitches, feltBox, gableRoof, windowOn, button, pin, feltText, labelPlane, patchGeo, leaned } from './kit.js'
import { mulberry, ribbonTexture } from './tex.js'

export function buildKernel(ctx) {
  const { B, S, A, PR, C, KY, root, anim } = ctx
  const r = mulberry(31)
  // the kernel block (its south face is the quay)
  feltBox(B, S, { x: 0, y: -1, z: 4.75, w: 128, h: KY + 1, d: 50.5, color: C.kBase, thread: C.cream, r: 0.5, step: 0.45 })
  // quilt
  const nx = 21
  const nz = 8
  const x0 = -63.5
  const z0 = -15
  const pw = 127 / nx
  const pd = 44.5 / nz
  const dark = [8, 9, 10, 11, 12, 13, 14]
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < nz; j++) B.add('prints', patchGeo(pw, pd, 0.3, PR.uv(dark[Math.floor(r() * dark.length)])), { m: M(x0 + pw * (i + 0.5), KY, z0 + pd * (j + 0.5)), keepUV: true })
  for (let i = 1; i < nx; i++) S.running(V(x0 + pw * i, KY + 0.03, z0), V(x0 + pw * i, KY + 0.03, 29.5), V(0, 1, 0), C.kSeam, { dash: 0.42, gap: 0.3, r: 0.04 })
  for (let j = 1; j < nz; j++) S.running(V(x0, KY + 0.03, z0 + pd * j), V(-x0, KY + 0.03, z0 + pd * j), V(0, 1, 0), C.kSeam, { dash: 0.42, gap: 0.3, r: 0.04 })
  // concourse at the wall foot
  B.add('felt', new RoundedBoxGeometry(127, 0.4, 5, 2, 0.12), { color: C.kSlate, m: M(0, KY + 0.15, -17.7) })
  S.running(V(-63, KY + 0.36, -15.5), V(63, KY + 0.36, -15.5), V(0, 1, 0), C.cream, { dash: 0.3, gap: 0.18 })

  vfs(ctx, -13, 7)
  proc(ctx, -34, -6)
  yard(ctx)
  ringBuffer(ctx, 16, 24)
  clockTower(ctx, 45, 13)
  pageCache(ctx, -22, 20)
  taskHall(ctx, -47, 18)
  signalPost(ctx, 38, 1)
  // a few button lamps in the kernel (cool)
  for (const [x, z] of [[-26, 8], [-4, -10], [-8, 24], [44, 4], [36, 22], [-58, 8], [-34, 26], [54, 22]]) kLamp(ctx, x, z)
}

function kLamp(ctx, x, z) {
  const { B, S, C, KY } = ctx
  B.add('metal', new THREE.CylinderGeometry(0.07, 0.1, 4.2, 8).translate(0, 2.1, 0), { color: '#BFC5CC', m: M(x, KY, z) })
  button(B, S, M(x, KY + 4.5, z, 0, -Math.PI / 2), { r: 0.42, t: 0.16, color: '#FFF1C8', bin: 'glow', k: 2.0 })
  button(B, S, M(x, KY + 4.7, z, 0, -Math.PI / 2), { r: 0.55, t: 0.14, color: C.kTeal, thread: C.cream })
}

function vfs(ctx, cx, cz) {
  const { B, S, A, C, KY } = ctx
  const R = 7
  const H = 4.4
  B.add('felt', new THREE.CylinderGeometry(R, R, H, 48), { color: C.kTeal, m: M(cx, KY + H / 2, cz) })
  // blanket stitch around the top and bottom rims
  const N = 120
  for (let i = 0; i < N; i++) {
    const a0 = (i / N) * Math.PI * 2
    const a1 = ((i + 1) / N) * Math.PI * 2
    const n0 = V(Math.sin(a0), 0, Math.cos(a0))
    const p = (a, y) => V(cx + Math.sin(a) * (R + 0.02), y, cz + Math.cos(a) * (R + 0.02))
    S.seg(p(a0, KY + H - 0.12), p(a1, KY + H - 0.12), n0, C.cream, 0.035)
    S.seg(p(a0, KY + H - 0.12), p(a0, KY + H - 0.42), n0, C.cream, 0.035)
    S.seg(p(a0, KY + 0.35), p(a1, KY + 0.35), n0, C.cream, 0.035)
    S.seg(p(a0, KY + 0.35), p(a0, KY + 0.65), n0, C.cream, 0.035)
  }
  // pincushion dome: 8 puffed lobes, tufted at the top with a button
  const dome = new THREE.SphereGeometry(R + 0.2, 64, 16, 0, Math.PI * 2, 0, Math.PI / 2)
  const p = dome.attributes.position
  const v = V()
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i)
    const a = Math.atan2(v.x, v.z)
    const lobe = 1 + 0.07 * Math.abs(Math.cos(a * 4))
    const yy = v.y / (R + 0.2)
    v.x *= lobe
    v.z *= lobe
    v.y = v.y * 0.62 * (1 - 0.12 * Math.pow(1 - yy, 3))
    p.setXYZ(i, v.x, v.y, v.z)
  }
  dome.computeVertexNormals()
  B.add('felt', dome, { color: C.kNavy, m: M(cx, KY + H, cz) })
  // seams down the lobes
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2 + Math.PI / 8
    const pts = []
    for (let s = 0; s <= 12; s++) {
      const th = (s / 12) * (Math.PI / 2) * 0.96
      const rr = (R + 0.2) * Math.sin(th) * (1 + 0.07 * Math.abs(Math.cos(a * 4)))
      const yy = (R + 0.2) * Math.cos(th)
      const y2 = yy * 0.62 * (1 - 0.12 * Math.pow(1 - yy / (R + 0.2), 3))
      pts.push(V(cx + Math.sin(a) * rr * 1.004, KY + H + y2 + 0.04, cz + Math.cos(a) * rr * 1.004))
    }
    S.runPath(pts, (i) => V().subVectors(pts[i], V(cx, KY + H, cz)).normalize(), C.mustard, { dash: 0.3, gap: 0.16, r: 0.045 })
  }
  const topY = KY + H + (R + 0.2) * 0.62
  button(B, S, M(cx, topY + 0.05, cz, 0, -Math.PI / 2), { r: 0.9, t: 0.3, color: C.mustard, thread: C.navyRoof })
  // the stuffed "/"
  const sl = new THREE.Shape()
  sl.moveTo(-2.4, 0)
  sl.lineTo(-0.6, 0)
  sl.lineTo(2.4, 7.6)
  sl.lineTo(0.6, 7.6)
  sl.closePath()
  const slg = new THREE.ExtrudeGeometry(sl, { depth: 1.6, bevelEnabled: true, bevelThickness: 0.45, bevelSize: 0.5, bevelSegments: 4, curveSegments: 4 })
  slg.translate(0, 0, -0.8)
  B.add('felt', slg, { color: C.mustard, m: M(cx, topY + 0.6, cz, 0.3) })
  // blanket stitch round the slash's face
  {
    const pts = [[-2.4, 0], [-0.6, 0], [2.4, 7.6], [0.6, 7.6]].map(([a, b]) => V(a, b + 0.0, 0.0))
    const m = M(cx, topY + 0.6, cz, 0.3)
    for (const f of [1, -1]) {
      const n = V(0, 0, f).transformDirection(m)
      const P = pts.map((p) => V(p.x, p.y, f * (0.8 + 0.47)).applyMatrix4(m))
      const ctr = V().addVectors(P[0], P[2]).multiplyScalar(0.5)
      for (let i = 0; i < 4; i++) {
        const a = P[i].clone().lerp(ctr, 0.07)
        const b = P[(i + 1) % 4].clone().lerp(ctr, 0.07)
        const mid = V().addVectors(a, b).multiplyScalar(0.5)
        const inward = V().subVectors(ctr, mid).normalize()
        S.blanket(a, b, n, inward, C.navyRoof, { step: 0.4, depth: 0.32, r: 0.045 })
      }
    }
  }
  // dentry pins: pennants with path names
  const names = ['etc', 'var', 'log', 'home', 'proc', 'dev', 'usr', 'tmp', 'gabby.log']
  names.forEach((nm, i) => {
    const a = (i / names.length) * Math.PI * 2 + 0.3
    const th = 0.75 + (i % 3) * 0.18
    const rr = (R + 0.2) * Math.sin(th)
    const yy = (R + 0.2) * Math.cos(th) * 0.62
    const tip = V(cx + Math.sin(a) * rr * 0.98, KY + H + yy - 0.2, cz + Math.cos(a) * rr * 0.98)
    const out = V(Math.sin(a), 0, Math.cos(a))
    const len = 4.4
    const dir = V().copy(out).multiplyScalar(0.55).add(V(0, 1, 0)).normalize()
    const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir)
    const m = new THREE.Matrix4().compose(tip, q, V(1, 1, 1))
    pin(B, m, { len, head: 0.3, headColor: [C.mustard, C.cream, C.sky, C.rose, C.sage][i % 5] })
    // pennant near the head, facing outward
    const reg = A.stitch(nm, { fg: '#2B3A5E', bg: '#F4ECDA', rows: 9, cell: 9, pad: 1 })
    const w = Math.min(3.8, 0.95 * reg.aspect)
    const at = tip.clone().addScaledVector(dir, len * 0.72)
    const pm = new THREE.Matrix4().compose(at, new THREE.Quaternion().setFromEuler(new THREE.Euler(0, a, 0)), V(1, 1, 1)).multiply(M(w / 2 + 0.05, 0, 0))
    B.add('felt', new RoundedBoxGeometry(w + 0.08, w / reg.aspect + 0.08, 0.04, 1, 0.015), { color: '#F4ECDA', m: pm })
    labelPlane(B, reg, pm.clone().multiply(M(0, 0, 0.025)), w)
    labelPlane(B, reg, pm.clone().multiply(M(0, 0, -0.025, Math.PI)), w)
  })
  // door + plaque
  const F = { p: (x, y, off = 0) => V(cx + x, KY + y, cz + R + off), n: V(0, 0, 1) }
  F.m = (x, y, off = 0) => new THREE.Matrix4().setPosition(F.p(x, y, off))
  ctx.doorAt(F, 0, C.mustard, null, { base: 0.3 })
  ctx.plaque(F, 0, 3.4, 'VFS  /', 2.6, { fg: '#F4ECDA', bg: '#2B3A5E', back: C.mustard, rows: 9, cell: 10 })
}

function proc(ctx, cx, cz) {
  const { B, S, A, C, KY } = ctx
  const w = 7.6
  const d = 3.2
  const h = 5.0
  const f = feltBox(B, S, { x: cx, y: KY, z: cz, w, h, d, color: C.kNavy, thread: C.cream })
  const F = f.front
  const pids = ['1', '2', '17', '88', '311', '402', '611', '902', '977', '1024', '1144', '1203', '1312', '1438', '1701', '1800', '1902', '2048', '2101', '2210', '2304', '2311', '2400', '2522']
  const cols = 6
  const rows = 4
  const cw = 1.05
  const ch = 0.86
  pids.forEach((pid, i) => {
    const c = i % cols
    const rr = Math.floor(i / cols)
    const x = (c - (cols - 1) / 2) * (cw + 0.1)
    const y = 0.75 + (rows - 1 - rr) * (ch + 0.1)
    const hot = pid === '1312'
    // pocket back (shadowed) and front flap
    B.add('felt', new RoundedBoxGeometry(cw, ch, 0.1, 1, 0.04), { color: C.kDeep, m: F.m(x, y + ch / 2, 0.03) })
    B.add('felt', new RoundedBoxGeometry(cw, ch * 0.56, 0.32, 2, 0.08), { color: hot ? C.pink : C.kSlateLt, m: F.m(x, y + ch * 0.28, 0.2) })
    S.running(F.p(x - cw / 2 + 0.08, y + ch * 0.53, 0.37), F.p(x + cw / 2 - 0.08, y + ch * 0.53, 0.37), F.n, hot ? '#7A1F4A' : C.cream, { dash: 0.1, gap: 0.06, r: 0.02 })
    const reg = A.stitch(pid, { fg: hot ? '#5A1238' : '#22304F', bg: hot ? '#FBD3E3' : C.aida, rows: 11, cell: 5, pad: 1 })
    labelPlane(B, reg, F.m(x, y + ch * 0.24, 0.37), Math.min(cw * 0.8, 0.3 * reg.aspect))
    if (hot) {
      // a folded note sticking out: fd/3 -> (deleted)
      const note = A.stitch('fd/3 ->\ngabby.log.1\n(deleted)', { fg: C.red, bg: '#FBF5E8', rows: 10, cell: 4, pad: 1 })
      const m = F.m(x + 0.05, y + ch * 0.72, 0.16).multiply(M(0, 0, 0, 0, -0.1, 0.08))
      B.add('felt', new RoundedBoxGeometry(0.82, 0.82 / note.aspect + 0.04, 0.03, 1, 0.01), { color: '#FBF5E8', m })
      labelPlane(B, note, m.clone().multiply(M(0, 0, 0.02)), 0.78)
    }
  })
  // scalloped awning
  const aw = w + 0.8
  B.add('felt', new RoundedBoxGeometry(aw, 0.16, 1.9, 1, 0.06), { color: C.cream, m: F.m(0, h - 0.15, 0.85).multiply(M(0, 0, 0, 0, 0.35)) })
  const ns = 9
  for (let i = 0; i < ns; i++) {
    const sx = -aw / 2 + (aw / ns) * (i + 0.5)
    const g = new THREE.CircleGeometry(aw / ns / 2, 16, Math.PI, Math.PI)
    B.add('felt', new THREE.ExtrudeGeometry(new THREE.Shape(circlePts(aw / ns / 2)), { depth: 0.12, bevelEnabled: false }), { color: i % 2 ? C.kTeal : C.cream, m: F.m(sx, h - 0.47, 1.78) })
    g.dispose()
  }
  // "/proc" letters on the roof
  B.add('felt', feltText('/proc', 1.25, 0.35), { color: C.mustard, m: F.m(0, h + 0.05, -0.6) })
  // counter
  B.add('wood', new RoundedBoxGeometry(w - 0.6, 0.18, 0.7, 1, 0.05), { color: C.wood, m: F.m(0, 0.62, 0.55) })
}

function circlePts(r) {
  const pts = []
  for (let a = Math.PI; a <= Math.PI * 2 + 1e-6; a += Math.PI / 12) pts.push(new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r + 0.0))
  return pts
}

function yard(ctx) {
  const { B, S, A, C, KY } = ctx
  const xs = [2, 9, 16, 23, 30]
  const zs = [-7, 2.5, 12]
  const pal = [C.iA, C.iB, C.iC, C.iD]
  const roofs = [C.kTeal, C.kNavy, C.kSlate]
  let n = 1834998
  let k = 0
  for (const z of zs)
    for (const x of xs) {
      k++
      n += 3 + (k * 7) % 5
      if (x === 16 && z === 12) {
        deleted(ctx, x, z)
        continue
      }
      const fresh = x === 23 && z === 12
      const ino = fresh ? 1835377 : n
      const links = fresh ? 1 : k % 5 === 2 ? 2 : 1
      const f = feltBox(B, S, { x, y: KY, z, w: 3.6, h: 3.0, d: 3.6, color: pal[k % pal.length], thread: C.cream, step: 0.34, r: 0.16 })
      const F = f.front
      ctx.doorAt(F, -0.75, roofs[k % 3], null, { base: 0.3 })
      windowOn(B, S, F, 0.95, 1.05, 0.8, 1.0, { glass: fresh ? '#2A3550' : C.glass, frame: C.cream })
      gableRoof(B, S, { x, y: KY + 3.0, z, w: 3.6, d: 3.6, pitch: 2.0, over: 0.3, color: roofs[k % 3], wall: pal[k % pal.length], ridgeZ: true })
      ctx.plaque(F, 0, 3.62, `INODE ${ino}\nLINKS ${links}`, 1.7, { rows: 10, cell: 9 })
      if (fresh) ctx.plaque(F, 0.95, 0.35 + 0.0, 'gabby.log', 0.8, { rows: 11 })
    }
  // yard sign
  const sx = -2.2
  const sz = 16.6
  B.add('wood', new THREE.CylinderGeometry(0.08, 0.1, 2.6, 6).translate(0, 1.3, 0), { color: C.needle, m: M(sx, KY, sz) })
  const reg = A.stitch('INODE YARD\next4 · nvme0n1p2', { fg: '#F4ECDA', bg: '#2F5D6B', rows: 12, cell: 5, pad: 2, border: '#E0A33A' })
  B.add('felt', new RoundedBoxGeometry(2.5, 2.5 / reg.aspect + 0.1, 0.1, 1, 0.04), { color: C.mustard, m: M(sx, KY + 2.4, sz) })
  labelPlane(B, reg, M(sx, KY + 2.4, sz + 0.06), 2.4)
  // low craft-stick fence along the yard front
  for (let x = -0.5; x <= 32.6; x += 0.7) {
    if (Math.abs(x - 12.5) < 1.2) continue
    B.add('wood', new RoundedBoxGeometry(0.14, 0.9, 0.05, 1, 0.03), { color: C.wood, m: M(x, KY + 0.75, 16.8) })
  }
  B.add('wood', new RoundedBoxGeometry(33.2, 0.12, 0.05, 1, 0.02), { color: C.wood, m: M(16.05, KY + 0.95, 16.75) })
}

// the deleted-but-open file: bleached felt, no blanket stitch, outlined in red
// tacking, leaning a little, as if only the pin and fd 3's yarn keep it up
function deleted(ctx, x, z) {
  const { A, C, KY } = ctx
  const w = 3.6
  const h = 3.0
  const d = 3.6
  const L = M(x, KY, z).multiply(M(0, 0, 0, 0, 0, -0.06)).multiply(M(-x, -KY, -z))
  const { LB: B, LS: S } = leaned(ctx.B, ctx.S, L)
  ctx.LB = B
  ctx.LS = S
  const f = feltBox(B, S, { x, y: KY, z, w, h, d, color: C.bleach, stitch: false, r: 0.16 })
  const F = f.front
  ctx.doorAt(F, -0.75, '#D8D0C4', null, { knob: C.brass, base: 0.3 })
  ctx.deletedKnob = F.p(-0.75 + 0.42, 0.3 + 1.13, 0.24).applyMatrix4(L)
  windowOn(B, S, F, 0.95, 1.05, 0.8, 1.0, { glass: '#FFD98A', frame: '#EDE6DA', k: 1.8 })
  for (const side of ['east', 'west']) windowOn(B, S, f[side], 0, 1.05, 0.8, 1.0, { glass: '#FFD98A', frame: '#EDE6DA', k: 1.8 })
  const pitch = 2.0
  const over = 0.3
  gableRoof(B, S, { x, y: KY + h, z, w, d, pitch, over, color: C.bleach, wall: C.bleach, thread: C.red, ridgeZ: true })
  // red tacking along every edge (long, bold dashes)
  const tk = { dash: 0.5, gap: 0.22, r: 0.085, lift: 0.05 }
  const c = [V(x - w / 2, 0, z + d / 2), V(x + w / 2, 0, z + d / 2), V(x + w / 2, 0, z - d / 2), V(x - w / 2, 0, z - d / 2)]
  for (let i = 0; i < 4; i++) {
    const a = c[i]
    const b = c[(i + 1) % 4]
    const mid = V().addVectors(a, b).multiplyScalar(0.5)
    const n = V(mid.x - x, 0, mid.z - z).normalize()
    const out = V(a.x - x, 0, a.z - z).normalize().multiplyScalar(0.03)
    S.running(V(a.x, KY + 0.12, a.z).add(out), V(a.x, KY + h - 0.1, a.z).add(out), out.clone().normalize(), C.red, tk)
    S.running(V(a.x, KY + h - 0.08, a.z).addScaledVector(n, 0.02), V(b.x, KY + h - 0.08, b.z).addScaledVector(n, 0.02), n, C.red, tk)
    S.running(V(a.x, KY + 0.12, a.z).addScaledVector(n, 0.02), V(b.x, KY + 0.12, b.z).addScaledVector(n, 0.02), n, C.red, tk)
  }
  // gables, both eaves and the ridge
  for (const s of [-1, 1]) {
    const zz = z + s * (d / 2 + 0.05)
    S.running(V(x - w / 2 - 0.25, KY + h + 0.1, zz), V(x, KY + h + 2.15, zz), V(0, 0, s), C.red, tk)
    S.running(V(x, KY + h + 2.15, zz), V(x + w / 2 + 0.25, KY + h + 0.1, zz), V(0, 0, s), C.red, tk)
  }
  {
    const t = 0.34
    const half = w / 2 + over
    const slope = Math.hypot(half, pitch)
    const ang = Math.atan2(pitch, half)
    const base = M(x, KY + h, z, Math.PI / 2)
    const ll = d / 2 + over - 0.15
    for (const s of [-1, 1]) {
      const m = base.clone().multiply(M(0, pitch / 2 + t * 0.2, (s * half) / 2, 0, s * ang))
      const nrm = V(0, 1, 0).transformDirection(m)
      for (const zz of [s * (slope / 2 - 0.2), -s * (slope / 2 - 0.22)]) S.running(V(-ll, t / 2 + 0.02, zz).applyMatrix4(m), V(ll, t / 2 + 0.02, zz).applyMatrix4(m), nrm, C.red, tk)
    }
  }
  // plaque in the accent
  ctx.plaque(F, 0, 3.62, 'INODE 1835021\nLINKS 0', 1.7, { rows: 10, cell: 9, fg: '#2B2B3A', fg2: C.red, border: C.red })
  // swing tag on the door: the name it lost
  const tag = A.stitch('gabby.log.1\n(deleted)', { fg: C.red, bg: '#EAD9B4', rows: 10, cell: 8, pad: 2, border: C.red })
  const tm = F.m(-0.75 + 0.15, 1.2, 0.25).multiply(M(0, 0, 0, 0, 0, 0.12))
  B.add('felt', new RoundedBoxGeometry(0.9, 0.9 / tag.aspect + 0.06, 0.04, 1, 0.015), { color: '#E5D2A8', m: tm })
  labelPlane(B, tag, tm.clone().multiply(M(0, 0, 0.025)), 0.84)
  ctx.LB = null
  ctx.LS = null
  // tailor's chalk outline on the ground, as if marked for cutting
  const g = 0.9
  const cc = [V(x - w / 2 - g, KY + 0.33, z + d / 2 + g), V(x + w / 2 + g, KY + 0.33, z + d / 2 + g), V(x + w / 2 + g, KY + 0.33, z - d / 2 - g), V(x - w / 2 - g, KY + 0.33, z - d / 2 - g)]
  for (let i = 0; i < 4; i++) ctx.S.running(cc[i], cc[(i + 1) % 4], V(0, 1, 0), '#F2EEE6', { dash: 0.5, gap: 0.3, r: 0.07, lift: 0.0 })
  // a long red-headed pin through the roof: held in place
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.22, 0, -0.3))
  const pm = new THREE.Matrix4().compose(V(x + 0.1, KY + 0.6, z - 0.2), q, V(1, 1, 1))
  pin(ctx.B, pm, { len: 7, head: 0.45, headColor: C.red, headBin: 'button' })
}

function ringBuffer(ctx, cx, cz) {
  const { B, S, A, C, KY, root, anim, mats } = ctx
  const half = 9.5
  const rs = 0.9
  const yc = KY + 2.6
  const rh = 1.35
  // spools
  for (const s of [-1, 1]) {
    const x = cx + s * half
    B.add('wood', new THREE.CylinderGeometry(rs - 0.05, rs - 0.05, rh + 0.5, 20), { color: C.wood, m: M(x, yc, cz) })
    for (const e of [-1, 1]) B.add('wood', new THREE.CylinderGeometry(rs + 0.4, rs + 0.4, 0.24, 24), { color: C.woodDk, m: M(x, yc + e * (rh / 2 + 0.3), cz) })
    B.add('wood', new THREE.CylinderGeometry(0.22, 0.3, yc - KY - rh / 2 - 0.4, 8).translate(0, (yc - KY - rh / 2 - 0.4) / 2, 0), { color: C.woodDk, m: M(x, KY, cz) })
  }
  // the ribbon loop
  const L = 4 * half + 2 * Math.PI * rs
  const pts = []
  const N = 160
  for (let i = 0; i <= N; i++) {
    let s = (i / N) * L
    let x, z, nx, nz
    if (s < 2 * half) (x = cx + half - s), (z = cz - rs), (nx = 0), (nz = -1)
    else if ((s -= 2 * half) < Math.PI * rs) {
      const a = Math.PI + s / rs
      x = cx - half + Math.sin(a) * rs
      z = cz + Math.cos(a) * rs
      nx = Math.sin(a)
      nz = Math.cos(a)
    } else if ((s -= Math.PI * rs) < 2 * half) (x = cx - half + s), (z = cz + rs), (nx = 0), (nz = 1)
    else {
      s -= 2 * half
      const a = s / rs
      x = cx + half + Math.sin(a) * rs
      z = cz + Math.cos(a) * rs
      nx = Math.sin(a)
      nz = Math.cos(a)
    }
    pts.push([x + nx * 0.02, z + nz * 0.02, (i / N)])
  }
  const pos = []
  const uv = []
  const idx = []
  pts.forEach(([x, z, u], i) => {
    pos.push(x, yc - rh / 2, z, x, yc + rh / 2, z)
    uv.push(u, 0, u, 1)
    if (i) {
      const a = (i - 1) * 2
      idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3)
    }
  })
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  const text = '[51840.426295] EXT4-fs (nvme0n1p2): inode 1835021 has 0 links, held open  ·  [    1.214503] nvme nvme0: pci function 0000:01:00.0  ·  '
  const rt = ribbonTexture(text, { cell: 6, rows: 11 })
  const rep = L / (rt.aspect * rh)
  rt.tex.repeat.set(rep, 1)
  const uFront = (2 * half + Math.PI * rs) / L
  // anchor: the word "inode" sits 2 m into the front run at t = 2
  const charFrac = text.indexOf('[51840') / text.length
  const uAnchor = (2 * half + Math.PI * rs + 2.3) / L
  const mat = new THREE.MeshStandardMaterial({ map: rt.tex, roughness: 0.9, side: THREE.FrontSide })
  const rib = new THREE.Mesh(g, mat)
  rib.castShadow = true
  rib.receiveShadow = true
  root.add(rib)
  const inner = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#E9DFC8', roughness: 0.95, side: THREE.BackSide }))
  inner.receiveShadow = true
  root.add(inner)
  // selvedge running stitch along both edges of the loop
  for (let i = 0; i < pts.length - 1; i += 1) {
    const [x0, z0] = pts[i]
    const [x1, z1] = pts[i + 1]
    const n = V(z1 - z0, 0, -(x1 - x0)).normalize().negate()
    if (i % 2) continue
    for (const yy of [yc - rh / 2 + 0.05, yc + rh / 2 - 0.05]) S.seg(V(x0, yy, z0).addScaledVector(n, 0.015), V(x1, yy, z1).addScaledVector(n, 0.015), n, '#2C7D82', 0.03)
  }
  anim.push((t) => {
    rt.tex.offset.x = charFrac - uAnchor * rep + ((t - 2) * 0.6) / (rt.aspect * rh)
  })
  // the hoop: the ribbon runs through it (the "ring")
  const hx = cx + 8.7
  const hz = cz + rs
  const hoop = new THREE.TorusGeometry(1.2, 0.13, 10, 40)
  hoop.rotateY(Math.PI / 2)
  B.add('wood', hoop, { color: C.wood, m: M(hx, yc, hz) })
  B.add('wood', new THREE.TorusGeometry(1.33, 0.11, 10, 40).rotateY(Math.PI / 2), { color: C.woodDk, m: M(hx, yc, hz) })
  B.add('metal', new RoundedBoxGeometry(0.3, 0.5, 0.3, 1, 0.06), { color: C.brass, m: M(hx, yc + 1.45, hz) })
  B.add('wood', new THREE.CylinderGeometry(0.12, 0.16, yc - 1.35 - KY, 8).translate(0, (yc - 1.35 - KY) / 2, 0), { color: C.woodDk, m: M(hx, KY, hz) })
  // the needle stitching the newest line in, with navy thread
  const nb = new Bins()
  const nd = new THREE.CylinderGeometry(0.035, 0.005, 2.4, 8)
  nb.add('metal', nd, { color: '#D4D8DE', m: M(0, 0, 0) })
  const eye = new THREE.TorusGeometry(0.06, 0.018, 6, 12)
  nb.add('metal', eye, { color: '#D4D8DE', m: M(0, 1.18, 0) })
  const ng = new THREE.Group()
  nb.build(mats, ng)
  ng.position.set(hx + 0.35, yc + 0.2, hz + 0.6)
  ng.rotation.set(0.9, 0, -0.35)
  root.add(ng)
  anim.push((t) => {
    const u = 0.5 + 0.5 * Math.sin(t * 2.2)
    ng.position.z = hz + 0.25 + u * 0.7
    ng.position.y = yc + 0.1 + u * 0.35
  })
  // plaque on a post
  const reg = A.stitch('printk ring buffer\ndmesg', { fg: '#F4ECDA', bg: '#2B3A5E', rows: 12, cell: 5, pad: 2, border: C.mustard })
  B.add('wood', new THREE.CylinderGeometry(0.08, 0.1, 2.4, 6).translate(0, 1.2, 0), { color: C.needle, m: M(cx - half - 2.2, KY, cz + 2.4) })
  B.add('felt', new RoundedBoxGeometry(2.6, 2.6 / reg.aspect + 0.1, 0.1, 1, 0.04), { color: C.mustard, m: M(cx - half - 2.2, KY + 2.6, cz + 2.4) })
  labelPlane(B, reg, M(cx - half - 2.2, KY + 2.6, cz + 2.46), 2.5)
}

function clockTower(ctx, cx, cz) {
  const { B, S, A, C, KY } = ctx
  const f = feltBox(B, S, { x: cx, y: KY, z: cz, w: 5, h: 12, d: 5, color: C.kSlate, thread: C.cream })
  const F = f.front
  gableRoof(B, S, { x: cx, y: KY + 12, z: cz, w: 5, d: 5, pitch: 3.2, color: C.kTeal, wall: C.kSlate })
  button(B, S, F.m(0, 8.8, 0.15), { r: 1.9, t: 0.34, color: '#F4ECDA', holes: false })
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2
    const c = F.p(Math.sin(a) * 1.45, 8.8 + Math.cos(a) * 1.45, 0.34)
    S.x(c, F.r, F.u, F.n, 0.18, C.navyRoof, 0.03)
  }
  S.seg(F.p(0, 8.8, 0.36), F.p(0.55, 9.75, 0.36), F.n, C.navyRoof, 0.07)
  S.seg(F.p(0, 8.8, 0.38), F.p(1.15, 8.45, 0.38), F.n, C.navyRoof, 0.05)
  button(B, S, F.m(0, 8.8, 0.42), { r: 0.16, t: 0.08, color: C.mustard, holes: false })
  ctx.doorAt(F, 0, C.kTeal, null, { base: 0.3 })
  ctx.plaque(F, 0, 5.6, 'SCHED\ncpu0 · cpu1', 2.4, { rows: 11 })
  windowOn(B, S, F, 0, 3.9, 0.9, 0.9, { glass: C.glass })
}

function signalPost(ctx, cx, cz) {
  const { B, S, C, KY } = ctx
  const f = feltBox(B, S, { x: cx, y: KY, z: cz, w: 6.4, h: 3.8, d: 4, color: C.kTeal, thread: C.cream })
  const F = f.front
  gableRoof(B, S, { x: cx, y: KY + 3.8, z: cz, w: 6.4, d: 4, pitch: 1.8, color: C.kNavy, wall: C.kTeal })
  ctx.doorAt(F, -1.6, C.mustard, null, { base: 0.3 })
  windowOn(B, S, F, 1.4, 1.0, 1.4, 1.1, { glass: C.glass })
  ctx.plaque(F, 0.2, 3.25, 'SIGNAL POST', 2.6, { rows: 11 })
  // telegram slot with a pink-edged SIGHUP envelope half in
  B.add('felt', new RoundedBoxGeometry(1.0, 0.16, 0.2, 1, 0.05), { color: '#1E2A44', m: F.m(1.4, 2.45, 0.06) })
  B.add('felt', new RoundedBoxGeometry(0.7, 0.42, 0.05, 1, 0.02), { color: '#F1E3C4', m: F.m(1.4, 2.55, 0.12).multiply(M(0, 0, 0, 0, 0, 0.06)) })
}

// page cache: a craft-stick rack of bobbins (pages held in memory)
function pageCache(ctx, cx, cz) {
  const { B, S, A, C, KY } = ctx
  const w = 11
  const h = 5
  const d = 2.2
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) B.add('wood', new RoundedBoxGeometry(0.22, h, 0.22, 1, 0.05), { color: C.woodDk, m: M(cx + sx * w / 2, KY + h / 2, cz + sz * d / 2) })
  const cols = ['#F3E8D2', '#86B4D3', '#93B184', '#2F7F86', '#E0A33A', '#B9A3CF', '#D98C8C', '#F28DB5', '#2B3A5E']
  for (let row = 0; row < 3; row++) {
    const y = KY + 0.5 + row * 1.6
    B.add('wood', new RoundedBoxGeometry(w + 0.3, 0.12, d + 0.2, 1, 0.04), { color: C.wood, m: M(cx, y, cz) })
    for (let k = 0; k < 9; k++) {
      const x = cx - w / 2 + 0.75 + k * 1.19
      const c = cols[(k * 5 + row * 3) % cols.length]
      const by = y + 0.06
      for (const e of [0, 1]) B.add('wood', new THREE.CylinderGeometry(0.5, 0.5, 0.1, 18), { color: C.spoolWood, m: M(x, by + 0.05 + e * 1.1, cz) })
      B.add('button', new THREE.CylinderGeometry(0.42, 0.42, 1.0, 18, 1, true), { color: c, m: M(x, by + 0.6, cz) })
      for (let q = 0; q < 5; q++) S.seg(V(x - 0.43, by + 0.2 + q * 0.2, cz + 0.12), V(x + 0.43, by + 0.25 + q * 0.2, cz + 0.12), V(0, 0, 1), c, 0.012)
    }
  }
  B.add('wood', new RoundedBoxGeometry(w + 0.3, 0.14, d + 0.2, 1, 0.04), { color: C.wood, m: M(cx, KY + h, cz) })
  const reg = A.stitch('PAGE CACHE', { fg: '#F4ECDA', bg: '#2B3A5E', rows: 12, cell: 6, pad: 2, border: C.mustard })
  B.add('felt', new RoundedBoxGeometry(3.6, 3.6 / reg.aspect + 0.12, 0.12, 1, 0.04), { color: C.mustard, m: M(cx, KY + h + 0.6, cz + 0.3) })
  labelPlane(B, reg, M(cx, KY + h + 0.6, cz + 0.37), 3.5)
}

function taskHall(ctx, cx, cz) {
  const { B, S, C, KY } = ctx
  const f = feltBox(B, S, { x: cx, y: KY, z: cz, w: 14, h: 6, d: 7, color: C.kSlate, thread: C.cream })
  const F = f.front
  for (const x of [-5, -2.6, 2.6, 5]) windowOn(B, S, F, x, 2.0, 1.4, 2.0, { glass: '#E9D9A8', frame: C.cream, k: 1.4 })
  ctx.doorAt(F, 0, C.mustard, null, { base: 0.3 })
  gableRoof(B, S, { x: cx, y: KY + 6, z: cz, w: 14, d: 7, pitch: 2.4, color: C.kTeal, wall: C.kSlate })
  ctx.plaque(F, 0, 4.9, 'TASK HALL  ·  task_struct', 4.2, { rows: 11 })
}
