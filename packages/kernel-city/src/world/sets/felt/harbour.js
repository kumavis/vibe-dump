// Hardware: an indigo denim sea stitched with sashiko waves. nvme0 is a felt
// barge carrying a giant wooden spool wound to the brim (a fat pink band of it
// is gabby.log.1's 31G), a tailor's tape round its waist; the interrupt line
// is a brass thimble hung as a bell; eth0 is a little felt sailboat; the boot
// lighthouse is a cotton reel on a rock. Behind the city: layered felt hills,
// felt clouds on threads, a button sun.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { V, M, Bins, Stitches, feltBox, button, pin, pompom, feltText, labelPlane } from './kit.js'
import { woundTexture, mulberry } from './tex.js'

export const SEA = 0.6

export function buildHarbour(ctx) {
  const { B, S, A, C, KY, root, anim, mats } = ctx
  // the sea cloth
  const sea = new THREE.PlaneGeometry(127, 58, 1, 1).rotateX(-Math.PI / 2)
  const sm = new THREE.Mesh(sea, mats.denim)
  sm.position.set(0, SEA, 59)
  sm.receiveShadow = true
  root.add(sm)
  mats.denim.map.repeat.set(127 / 23, 58 / 23)
  // rolled hem around the sea's three open sides
  const hem = (a, b) => {
    const d = V().subVectors(b, a)
    const L = d.length()
    const g = new THREE.CylinderGeometry(0.7, 0.7, L, 12).rotateZ(Math.PI / 2)
    const ang = Math.atan2(-d.z, d.x)
    B.add('felt', g, { color: C.indigoDk, m: M((a.x + b.x) / 2, SEA, (a.z + b.z) / 2, ang) })
    const n = V(0, 1, 0)
    S.running(V(a.x, SEA + 0.72, a.z), V(b.x, SEA + 0.72, b.z), n, C.cream, { dash: 0.34, gap: 0.22 })
  }
  hem(V(-63.5, 0, 88), V(63.5, 0, 88))
  hem(V(-63.5, 0, 30), V(-63.5, 0, 88))
  hem(V(63.5, 0, 30), V(63.5, 0, 88))
  // under-cloth: the linen the whole diorama sits on
  B.add('wood', new THREE.PlaneGeometry(1400, 1400).rotateX(-Math.PI / 2), { color: '#806249', m: M(0, -0.25, 0), uv: 0.07 })

  // mooring pins along the quay
  for (let x = -60; x <= 60; x += 10) pin(B, M(x, KY + 0.2, 29.2).multiply(M(0, 0, 0, 0, 0.35, 0)), { len: 2.4, head: 0.3, headColor: x % 20 ? C.cream : C.mustard })

  // piers (craft sticks on dowels)
  pier(ctx, -22, 30, 40.5, 3.2)
  pier(ctx, 4, 30, 41, 3)
  B.add('wood', new RoundedBoxGeometry(7, 0.3, 6, 1, 0.08), { color: C.wood, m: M(4, KY - 0.55, 44) })
  for (const [px, pz] of [[1, 41.5], [7, 41.5], [1, 46.5], [7, 46.5]]) B.add('wood', new THREE.CylinderGeometry(0.22, 0.22, 3, 8).translate(0, -1.5, 0), { color: C.woodDk, m: M(px, KY - 0.6, pz) })

  nvme(ctx, -24, 51)
  bell(ctx, 4, 44.5)
  sailboat(ctx, 26, 62)
  lighthouse(ctx, -40, 66)
  shears(ctx, 38, 39)
}

// a pair of real tailor's shears, set down on the sea cloth at true scale
function shears(ctx, px, pz) {
  const { B, S, C } = ctx
  const y = SEA + 0.25
  const blade = (s) => {
    const sh = new THREE.Shape()
    sh.moveTo(0, -0.9 * s)
    sh.lineTo(-19, -0.15 * s)
    sh.quadraticCurveTo(-19.6, 0, -19, 0.12 * s)
    sh.lineTo(0, 1.1 * s)
    sh.lineTo(2.2, 1.0 * s)
    sh.lineTo(2.4, -0.6 * s)
    sh.closePath()
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.32, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.1, bevelSegments: 2, curveSegments: 8 })
    g.rotateX(-Math.PI / 2)
    return g
  }
  const bow = (rx, rz, inner) => {
    const sh = new THREE.Shape()
    sh.absellipse(0, 0, rx, rz, 0, Math.PI * 2, false, 0)
    const hole = new THREE.Path()
    hole.absellipse(0, 0, rx - inner, rz - inner, 0, Math.PI * 2, true, 0)
    sh.holes.push(hole)
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.7, bevelEnabled: true, bevelThickness: 0.2, bevelSize: 0.2, bevelSegments: 3, curveSegments: 28 })
    g.rotateX(-Math.PI / 2)
    return g
  }
  const open = 0.2
  for (const [k, s] of [[0, 1], [1, -1]]) {
    const a = 0.2 + s * open * 0.5
    const m = M(px, y + k * 0.48, pz, a)
    B.add('metal', blade(s), { color: '#8E949C', m })
    // shank and bow (black japanned)
    const shank = new THREE.Shape()
    shank.moveTo(2.2, -0.7)
    shank.lineTo(6.5, -0.5 + s * 0.6)
    shank.lineTo(6.6, 0.9 + s * 0.6)
    shank.lineTo(2.2, 1.0)
    shank.closePath()
    const sg = new THREE.ExtrudeGeometry(shank, { depth: 0.5, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.12, bevelSegments: 2 })
    sg.rotateX(-Math.PI / 2)
    B.add('button', sg, { color: '#24242A', m })
    B.add('button', bow(s > 0 ? 3.0 : 2.3, s > 0 ? 1.9 : 1.6, 0.6), { color: '#24242A', m: m.clone().multiply(M(8.6 + (s > 0 ? 0.6 : 0), 0, -s * 1.0 + 0.2, s * 0.25)) })
  }
  // pivot screw
  B.add('metal', new THREE.CylinderGeometry(0.55, 0.55, 1.3, 20), { color: '#9EA4AC', m: M(px, y + 0.5, pz) })
  B.add('metal', new THREE.CylinderGeometry(0.75, 0.75, 0.18, 24), { color: '#B7BCC4', m: M(px, y + 1.15, pz) })
}

function pier(ctx, x, z0, z1, w) {
  const { B, C, KY } = ctx
  for (let z = z0 + 0.3; z < z1; z += 0.42) B.add('wood', new RoundedBoxGeometry(w, 0.12, 0.36, 1, 0.04), { color: C.wood, m: M(x, KY - 0.45, z) })
  for (let z = z0 + 2; z < z1; z += 4) for (const s of [-1, 1]) B.add('wood', new THREE.CylinderGeometry(0.16, 0.16, 3.4, 8).translate(0, -1.7, 0), { color: C.woodDk, m: M(x + s * (w / 2 - 0.2), KY - 0.4, z) })
}

function hullGeo(L, Bm, H) {
  const sh = new THREE.Shape()
  sh.moveTo(-L / 2, -Bm / 2 + 0.8)
  sh.quadraticCurveTo(-L / 2, -Bm / 2, -L / 2 + 1, -Bm / 2)
  sh.lineTo(L / 2 - 3.5, -Bm / 2)
  sh.quadraticCurveTo(L / 2, -Bm / 2 + 0.4, L / 2 + 0.6, 0)
  sh.quadraticCurveTo(L / 2, Bm / 2 - 0.4, L / 2 - 3.5, Bm / 2)
  sh.lineTo(-L / 2 + 1, Bm / 2)
  sh.quadraticCurveTo(-L / 2, Bm / 2, -L / 2, Bm / 2 - 0.8)
  sh.closePath()
  const g = new THREE.ExtrudeGeometry(sh, { depth: H, bevelEnabled: true, bevelThickness: 0.35, bevelSize: 0.35, bevelSegments: 3, curveSegments: 10 })
  g.rotateX(-Math.PI / 2)
  return g
}

function nvme(ctx, cx, cz) {
  const { B, S, A, C, root, mats } = ctx
  const L = 20
  const Bm = 9
  const y0 = SEA - 0.35
  const H = 3.0
  B.add('felt', hullGeo(L, Bm, H), { color: C.hull, m: M(cx, y0, cz) })
  // mustard band + stitches along it
  B.add('felt', hullGeo(L + 0.25, Bm + 0.25, 0.5), { color: C.mustard, m: M(cx, y0 + 2.2, cz) })
  S.running(V(cx - L / 2 + 1, y0 + 2.8, cz + Bm / 2 + 0.38), V(cx + L / 2 - 3.6, y0 + 2.8, cz + Bm / 2 + 0.38), V(0, 0, 1), C.cream, { dash: 0.3, gap: 0.18 })
  S.running(V(cx - L / 2 + 1, y0 + 2.1, cz + Bm / 2 + 0.38), V(cx + L / 2 - 3.6, y0 + 2.1, cz + Bm / 2 + 0.38), V(0, 0, 1), C.cream, { dash: 0.3, gap: 0.18 })
  // deck
  const deckY = y0 + H + 0.35
  for (let x = cx - L / 2 + 0.6; x < cx + L / 2 - 2.5; x += 0.5) B.add('wood', new RoundedBoxGeometry(0.46, 0.1, Bm - 0.4, 1, 0.03), { color: C.wood, m: M(x, deckY, cz) })
  // name: a cross-stitched patch sewn onto the hull's side
  {
    const reg = A.stitch('nvme0', { rows: 14, cell: 10, fg: '#F4ECDA', bg: '#22304F', pad: 3, border: '#E0A33A' })
    const w = 4.6
    const h = w / reg.aspect
    const m = M(cx + 1.2, y0 + 1.05, cz + Bm / 2 + 0.36)
    B.add('felt', new RoundedBoxGeometry(w + 0.3, h + 0.3, 0.1, 1, 0.04), { color: '#22304F', m })
    labelPlane(B, reg, m.clone().multiply(M(0, 0, 0.06)), w)
    const P = (x, y) => V(x, y, 0.07).applyMatrix4(m)
    const n = V(0, 0, 1)
    const hw = w / 2 + 0.08
    const hh = h / 2 + 0.08
    S.runPath([P(-hw, -hh), P(hw, -hh), P(hw, hh), P(-hw, hh), P(-hw, -hh)], n, C.cream, { dash: 0.22, gap: 0.12, r: 0.04 })
  }
  // the spool: wooden flanges, wound core
  const sx = cx - 2.5
  const R = 3.7
  const Hs = 5.6
  const fl = 0.55
  for (const e of [0, 1]) B.add('wood', new THREE.CylinderGeometry(R + 0.6, R + 0.6, fl, 40), { color: C.spoolWood, m: M(sx, deckY + fl / 2 + e * (Hs + fl), cz) })
  B.add('wood', new THREE.CylinderGeometry(0.9, 0.9, 0.1, 20), { color: '#5A4636', m: M(sx, deckY + Hs + fl * 2 + 0.01, cz) })
  const bands = [
    ['#2B3A5E', 0.06], ['#93B184', 0.05], ['#F3E8D2', 0.06], ['#86B4D3', 0.05], ['#E0A33A', 0.04],
    ['#F28DB5', 0.42], // gabby.log.1: 31G of it, still wound on
    ['#B9A3CF', 0.05], ['#2F7F86', 0.07], ['#D98C8C', 0.05], ['#F3E8D2', 0.05], ['#6E8F5E', 0.05], ['#2B3A5E', 0.05],
  ]
  const wt = woundTexture(bands)
  const coreMat = new THREE.MeshPhysicalMaterial({ map: wt, roughness: 0.55, sheen: 0.6, sheenRoughness: 0.4, sheenColor: new THREE.Color(0.6, 0.6, 0.6) })
  const core = new THREE.Mesh(new THREE.CylinderGeometry(R, R, Hs, 64, 1, true), coreMat)
  core.position.set(sx, deckY + fl + Hs / 2, cz)
  core.castShadow = true
  core.receiveShadow = true
  root.add(core)
  // flip v so band order reads bottom-up as listed
  wt.repeat.set(1, -1)
  wt.offset.set(0, 1)
  // tailor's tape round its waist, the end hanging down the front: 31G, 100%
  const ty = deckY + fl + Hs * 0.62
  const circ = 2 * Math.PI * (R + 0.03)
  const reg = A.draw(1800, 34, (g, W, Hh) => {
    g.fillStyle = '#EFD36A'
    g.fillRect(0, 0, W, Hh)
    g.fillStyle = '#2B2B3A'
    const step = W / 31
    for (let i = 0; i < 31 * 10; i++) g.fillRect(i * (step / 10), 0, 1.2, i % 10 === 0 ? 16 : i % 5 === 0 ? 11 : 7)
    g.font = 'bold 15px "Verdana", Arial, sans-serif'
    g.textBaseline = 'bottom'
    for (let i = 1; i <= 31; i++) g.fillText(`${i}G`, i * step - step + 3, Hh - 2)
  })
  const tg = new THREE.CylinderGeometry(R + 0.04, R + 0.04, 0.45, 72, 1, true)
  const uv = tg.attributes.uv
  for (let k = 0; k < uv.count; k++) uv.setXY(k, reg.uv[0] + uv.getX(k) * (reg.uv[2] - reg.uv[0]), reg.uv[1] + uv.getY(k) * (reg.uv[3] - reg.uv[1]))
  B.add('labels', tg, { m: M(sx, ty, cz), keepUV: true })
  // hanging end
  const end = A.draw(140, 630, (g, W, Hh) => {
    g.fillStyle = '#EFD36A'
    g.fillRect(0, 0, W, Hh)
    g.fillStyle = '#2B2B3A'
    for (let i = 0; i < 40; i++) g.fillRect(0, i * 13, i % 5 === 0 ? 50 : 28, 2)
    g.save()
    g.translate(W / 2 + 28, Hh * 0.38)
    g.rotate(Math.PI / 2)
    g.font = 'bold 78px "Verdana", Arial, sans-serif'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillStyle = '#D2232A'
    g.fillText('31G', 0, 0)
    g.restore()
    g.fillStyle = '#D2232A'
    g.fillRect(0, Hh * 0.72, W, Hh * 0.28)
    g.save()
    g.translate(W / 2, Hh * 0.86)
    g.rotate(Math.PI / 2)
    g.font = 'bold 64px "Verdana", Arial, sans-serif'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillStyle = '#F7F0E2'
    g.fillText('100%', 0, 0)
    g.restore()
  })
  const ew = 0.62
  const eh = ew / end.aspect
  const em = M(sx + 0.6, ty - eh / 2 + 0.2, cz + R + 0.1, 0.12, 0, 0.0)
  labelPlane(B, end, em, ew)
  B.add('metal', new RoundedBoxGeometry(0.66, 0.12, 0.12, 1, 0.03), { color: '#C9CDD2', m: em.clone().multiply(M(0, -eh / 2 - 0.05, 0)) })
  // plaque on the deck rail
  const pr = A.stitch('nvme0n1 · 31G used · 100%', { fg: '#2B3A5E', bg: '#F4ECDA', rows: 12, cell: 5, pad: 2, border: '#2B3A5E' })
  B.add('felt', new RoundedBoxGeometry(5.6, 5.6 / pr.aspect + 0.12, 0.1, 1, 0.04), { color: C.mustard, m: M(cx + 5.6, deckY + 0.9, cz + Bm / 2 - 0.3) })
  labelPlane(B, pr, M(cx + 5.6, deckY + 0.9, cz + Bm / 2 - 0.24), 5.4)
  for (const s of [-1, 1]) B.add('wood', new THREE.CylinderGeometry(0.06, 0.06, 1.2, 6).translate(0, 0.6, 0), { color: C.woodDk, m: M(cx + 5.6 + s * 2.6, deckY, cz + Bm / 2 - 0.35) })
  // a crane on the barge (craft sticks), hook over the spool
  B.add('wood', new RoundedBoxGeometry(0.4, 9, 0.4, 1, 0.08), { color: C.woodDk, m: M(cx + 6.5, deckY + 4.5, cz - 2.5) })
  B.add('wood', new RoundedBoxGeometry(9.5, 0.35, 0.35, 1, 0.08), { color: C.woodDk, m: M(cx + 2.4, deckY + 9.0, cz - 2.5, 0, 0, -0.08) })
  S.seg(V(cx - 1.6, deckY + 9.2, cz - 2.5), V(cx - 1.6, deckY + 7.6, cz - 2.5), V(0, 0, 1), '#3A2F2A', 0.05)
}

function bell(ctx, cx, cz) {
  const { B, S, A, C, KY, root, anim, mats } = ctx
  const y0 = KY - 0.4
  for (const s of [-1, 1]) B.add('wood', new RoundedBoxGeometry(0.4, 7.4, 0.4, 1, 0.08), { color: C.woodDk, m: M(cx + s * 2.6, y0 + 3.7, cz) })
  B.add('wood', new RoundedBoxGeometry(6.2, 0.45, 0.5, 1, 0.08), { color: C.woodDk, m: M(cx, y0 + 7.4, cz) })
  // the thimble bell (animated swing)
  const tb = new Bins()
  const prof = []
  for (let i = 0; i <= 10; i++) {
    const a = (i / 10) * (Math.PI / 2)
    prof.push(new THREE.Vector2(0.9 + 0.35 * (1 - Math.cos(a)) * 0 + 1.1 * Math.sin(a) * 0.15 + 0.2 * (i / 10) + 0.0, 0))
  }
  const pts = [
    [0.0, 0.0], [0.55, 0.04], [0.9, 0.2], [1.08, 0.5], [1.16, 0.9], [1.22, 1.9], [1.28, 2.2], [1.34, 2.25], [1.3, 2.3], [1.18, 2.28], [1.12, 1.95], [1.06, 0.9],
  ].map(([a, b]) => new THREE.Vector2(a, -b))
  const th = new THREE.LatheGeometry(pts, 40)
  tb.add('metal', th, { color: C.brass })
  // dimples: tiny dark dots in rows
  const dot = new THREE.SphereGeometry(0.05, 5, 4)
  for (let row = 0; row < 7; row++)
    for (let k = 0; k < 28; k++) {
      const a = (k / 28) * Math.PI * 2 + row * 0.11
      const yy = -0.6 - row * 0.2
      const rr = 1.12 + row * 0.012 + 0.012
      tb.add('felt', dot, { color: '#6A5020', m: M(Math.sin(a) * rr, yy, Math.cos(a) * rr) })
    }
  B.add('metal', new THREE.TorusGeometry(0.18, 0.05, 6, 12), { color: C.brass, m: M(cx, y0 + 7.05, cz) })
  const grp = new THREE.Group()
  tb.build(mats, grp)
  const clap = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 10), mats.button)
  clap.geometry.setAttribute('color', new THREE.Float32BufferAttribute(new Array(clap.geometry.attributes.position.count * 3).fill(0.95), 3))
  clap.position.set(0, -2.1, 0)
  grp.add(clap)
  grp.position.set(cx, y0 + 6.95, cz)
  root.add(grp)
  anim.push((t) => {
    grp.rotation.z = Math.sin(t * 1.7) * 0.12
    grp.rotation.x = Math.sin(t * 1.1 + 1) * 0.04
  })
  // bell rope (yarn) down to the platform
  S.seg(V(cx + 2.2, y0 + 7.1, cz + 0.3), V(cx + 2.0, y0 + 1.5, cz + 0.4), V(0, 0, 1), '#2F7F86', 0.08)
  pompom(B, M(cx + 2.0, y0 + 1.4, cz + 0.4), 0.3, '#2F7F86', 2)
  // sign
  const reg = A.stitch('IRQ 42\nnvme0q1', { fg: '#F4ECDA', bg: '#2B3A5E', rows: 12, cell: 5, pad: 2, border: '#E0A33A' })
  B.add('felt', new RoundedBoxGeometry(1.8, 1.8 / reg.aspect + 0.1, 0.1, 1, 0.04), { color: C.mustard, m: M(cx - 2.6, y0 + 3.2, cz + 0.27) })
  labelPlane(B, reg, M(cx - 2.6, y0 + 3.2, cz + 0.33), 1.7)
}

function sailboat(ctx, cx, cz) {
  const { C, A, root, anim, mats } = ctx
  const b = new Bins()
  const s = new Stitches()
  b.add('felt', hullGeo(7, 3.2, 1.4), { color: C.rose, m: M(0, -0.5, 0) })
  b.add('felt', hullGeo(7.15, 3.35, 0.3), { color: C.cream, m: M(0, 0.55, 0) })
  b.add('wood', new THREE.CylinderGeometry(0.1, 0.12, 8, 8).translate(0, 4, 0), { color: C.woodDk, m: M(0.5, 1, 0) })
  const sh = new THREE.Shape()
  sh.moveTo(0, 0)
  sh.lineTo(3.6, 0)
  sh.quadraticCurveTo(2.2, 3, 0, 6.6)
  sh.closePath()
  b.add('felt', new THREE.ExtrudeGeometry(sh, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.05, bevelSegments: 1 }), { color: C.cream, m: M(0.62, 1.7, 0) })
  for (let k = 0; k < 4; k++) s.running(V(0.7, 2.4 + k * 1.3, 0.16), V(0.7 + 3.2 * (1 - (k * 1.3 + 0.7) / 6.6), 2.4 + k * 1.3, 0.16), V(0, 0, 1), C.kTeal, { dash: 0.2, gap: 0.12 })
  const reg = A.stitch('eth0', { fg: '#2B3A5E', bg: C.cream, rows: 12, cell: 6, pad: 1 })
  const tmp = new Bins()
  labelPlane(b, reg, M(1.7, 2.8, 0.17), 1.4)
  const g = new THREE.Group()
  b.build(mats, g)
  g.add(s.build(mats.thread))
  g.position.set(cx, SEA, cz)
  g.rotation.y = -0.35
  root.add(g)
  anim.push((t) => {
    g.position.y = SEA + Math.sin(t * 1.3) * 0.12
    g.rotation.z = Math.sin(t * 1.1 + 0.5) * 0.04
  })
}

function lighthouse(ctx, cx, cz) {
  const { B, S, A, C } = ctx
  pompom(B, M(cx, SEA - 0.4, cz, 0, 0, 0, 1, 0.45, 1), 5, '#8F8A86', 4)
  const y0 = SEA + 1.6
  const R = 1.7
  const H = 8.5
  for (const e of [0, 1]) B.add('wood', new THREE.CylinderGeometry(R + 0.55, R + 0.55, 0.5, 28), { color: C.spoolWood, m: M(cx, y0 + 0.25 + e * (H + 0.5), cz) })
  const n = 6
  for (let i = 0; i < n; i++) B.add('felt', new THREE.CylinderGeometry(R, R, H / n, 28, 1, true), { color: i % 2 ? C.cream : C.kTeal, m: M(cx, y0 + 0.5 + (H / n) * (i + 0.5), cz) })
  const top = y0 + H + 1.0
  button(B, S, M(cx, top + 0.6, cz), { r: 0.9, t: 0.4, color: '#FFE7A8', bin: 'glow', k: 2.4 })
  button(B, S, M(cx, top + 0.6, cz, Math.PI / 2), { r: 0.9, t: 0.4, color: '#FFE7A8', bin: 'glow', k: 2.4, holes: false })
  B.add('felt', new THREE.ConeGeometry(1.5, 1.6, 20), { color: C.rust, m: M(cx, top + 2.1, cz) })
  const reg = A.stitch('boot', { fg: '#2B3A5E', bg: C.cream, rows: 12, cell: 6, pad: 1 })
  labelPlane(B, reg, M(cx, y0 + 2.2, cz + R + 0.03), 1.4)
}

export function buildBackdrop(ctx) {
  const { B, S, C, root, anim, mats } = ctx
  const r = mulberry(19)
  const layers = [
    { z: -112, h: 22, col: C.hill1, amp: 8, f: 0.035 },
    { z: -132, h: 32, col: C.hill2, amp: 11, f: 0.025 },
    { z: -155, h: 44, col: C.hill3, amp: 14, f: 0.018 },
  ]
  layers.forEach((L, li) => {
    const sh = new THREE.Shape()
    const W = 420
    sh.moveTo(-W / 2, -2)
    const top = []
    for (let x = -W / 2; x <= W / 2; x += 6) {
      const y = L.h + Math.sin(x * L.f + li * 2) * L.amp + Math.sin(x * L.f * 2.7 + li) * L.amp * 0.35
      top.push([x, y])
      sh.lineTo(x, y)
    }
    sh.lineTo(W / 2, -2)
    sh.closePath()
    B.add('felt', new THREE.ExtrudeGeometry(sh, { depth: 0.8, bevelEnabled: true, bevelThickness: 0.3, bevelSize: 0.4, bevelSegments: 2 }), { color: L.col, m: M(0, 0, L.z), uv: 0.2 })
    // blanket stitch along the hill line
    for (let i = 0; i < top.length - 1; i++) {
      const a = V(top[i][0], top[i][1] - 0.6, L.z + 1.25)
      const b = V(top[i + 1][0], top[i + 1][1] - 0.6, L.z + 1.25)
      S.blanket(a, b, V(0, 0, 1), V(0, -1, 0), C.cream, { step: 1.0, depth: 0.9, r: 0.12 })
    }
  })
  // button sun
  button(B, S, M(70, 74, -150), { r: 9, t: 1.4, color: '#F2C25A', thread: '#B27A1E' })
  // felt clouds on threads
  const clouds = new THREE.Group()
  const cb = new Bins()
  const cs = new Stitches()
  const spots = [[-70, 50, -98], [-20, 56, -120], [32, 47, -100], [100, 55, -125], [-120, 44, -125]]
  spots.forEach(([x, y, z], i) => {
    for (let k = 0; k < 5; k++) {
      const rr = 3 + r() * 3.5
      const g = new THREE.SphereGeometry(rr, 20, 12)
      cb.add('felt', g, { color: C.cloud, m: M(x + (k - 2) * 4.2 + r() * 1.5, y + r() * 2 + (k === 2 ? 2 : 0), z, 0, 0, 0, 1, 0.75, 0.45) })
    }
    cs.seg(V(x, y + 4, z), V(x, y + 70, z), V(0, 0, 1), '#CFC6B4', 0.1)
    cs.running(V(x - 9, y - 1.8, z + 2.6), V(x + 9, y - 1.8, z + 2.6), V(0, 0, 1), '#D6CDBD', { dash: 0.8, gap: 0.5, r: 0.12 })
  })
  cb.build(mats, clouds)
  clouds.add(cs.build(mats.thread))
  root.add(clouds)
  anim.push((t) => {
    clouds.position.x = Math.sin(t * 0.2) * 1.2
  })
}
