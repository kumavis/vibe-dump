// The boundary (CLOCKWORK.md §9, §10): the great retaining wall dressed in
// brick piers, blind arches, a stone cornice and cast iron; the wrought-iron
// railing along the parapet; every lift (system call) a numbered brass
// pneumatic station: the station head on Library Lane with its enamel plates,
// gas lamp and the brass receiving bell the car docks under, a glass-and-brass
// tube down the wall face, the lit receiving station at the foot with its
// Ring 0 collar, and the brass birdcage car that rides it (one instanced mesh;
// set(u) / cagePos(u) as before). Gas lanterns on the piers, lamps over the
// enamel boards and glazed fanlights keep the face out of the murk. The libc clerks' ticket
// windows on the lane (concierge booths), the Syscall Concourse arcade in
// iron and glass with the split-flap syscall table, the ext4 gauge, and the
// lines that cross the wall: gutta-percha switchboard cables and the brass
// pneumatic line from VFS Plaza to the Clock Tower drum.
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { C, clockCtx, M, box as tbox, cyl, FONTS, surfMat } from './kit.js'
import { Y, Z, LIFTS, LIFT_DEST, CAGE, XW } from './layout.js'
import { hash } from '../rig.js'
import { TA, TB, TEDGE, ellBand, ellArc, ellShell, archRing, archPanel, cageGeometry, cagePlateGeometry, cagePlateAtlas, paintTable, paintGauge } from './cliff.parts.js'

// a route for a line from a point on the Heights down the cliff face at x = cx
// to a point in the Undercliff (strings, wires, ribbons, cables)
export function cliffRoute(a, b, cx, { lip = 0.6, sag = 1 } = {}) {
  const pts = [a.clone()]
  const lipY = Y.heights + lip
  const ax = a.x
  if (a.y > Y.heights + 1 && a.z < Z.edge - 6) {
    // a Heights signpost: the wire climbs over the eaves, then runs to the lip
    const hi = Y.heights + 6.8
    pts.push(new THREE.Vector3(ax, a.y + 2.4, a.z + 0.5))
    pts.push(new THREE.Vector3(ax + (cx - ax) * 0.35, hi, a.z + (Z.edge - a.z) * 0.35))
    pts.push(new THREE.Vector3(ax + (cx - ax) * 0.85, hi - 1.6 * sag, a.z + (Z.edge - a.z) * 0.85))
  } else pts.push(new THREE.Vector3((ax * 2 + cx) / 3, Math.max(a.y, lipY) + 0.2 - 0.6 * sag, (a.z * 2 + Z.edge) / 3))
  // where the lip and the coping fixings are, and whether it climbed from a
  // Heights post (signs.js reads these; a slack shape is a prefix of this)
  pts.lipI = pts.length
  pts.heights = pts.length > 2
  pts.push(new THREE.Vector3(cx, lipY, Z.edge - 0.5))
  pts.copeI = pts.length
  pts.push(new THREE.Vector3(cx, lipY - 0.6, Z.edge + 0.35))
  // down the face, leaving it well above the terrace and arcing to the target
  const leave = Math.max(b.y + 3.5, Y.upper + 6.5)
  // (a point half way down and one under the fixing keep the centripetal
  // curve proud of the face: without them it dipped ~0.5 m into the brick
  // between y 25 and 35)
  pts.push(new THREE.Vector3(cx, (lipY + leave) / 2, Z.edge + 0.4))
  pts.push(new THREE.Vector3(cx, leave + 1.2, Z.edge + 0.4))
  pts.push(new THREE.Vector3(cx, leave + 0.2, Z.edge + 0.55))
  const mid = new THREE.Vector3(cx + (b.x - cx) * 0.18, leave, Z.edge + 0.45 + (b.z - Z.edge) * 0.18)
  pts.push(mid)
  pts.push(new THREE.Vector3(cx + (b.x - cx) * 0.6, Math.max(b.y + 1.2, leave - 2.2 * sag), Z.edge + (b.z - Z.edge) * 0.6))
  pts.push(b.clone())
  return pts
}

const W = Z.edge // the wall face
const RAIL_Z = -64.6 // the parapet railing
const TUBE_TOP = 39.5 // the glass ends under the coping
const TUBE_BOT = 19.7 // ... and above the receiving station
const HEAD_Z = -64.45 // the station head's columns (behind the lip)
const GATE = 1.5 // half-width of each lift's gap in the railing
const BAND = 4.2 // brass bands on the tube, every ...

// an inside-out copy of a geometry (its inner face, for hollow shells)
function inside(g0) {
  const g = g0.index ? g0.toNonIndexed() : g0.clone()
  const p = g.attributes.position
  const nm = g.attributes.normal
  for (let i = 0; i < p.count; i += 3) {
    for (const a of [p, nm, g.attributes.uv]) {
      if (!a) continue
      for (let k = 0; k < a.itemSize; k++) {
        const t = a.array[(i + 1) * a.itemSize + k]
        a.array[(i + 1) * a.itemSize + k] = a.array[(i + 2) * a.itemSize + k]
        a.array[(i + 2) * a.itemSize + k] = t
      }
    }
  }
  for (let i = 0; i < nm.array.length; i++) nm.array[i] = -nm.array[i]
  return g
}

export function buildCliff(B, root, A, out) {
  out.lampsH ||= []
  out.lampsK ||= []
  out.pools ||= []
  out.puffs ||= []
  out.halosH ||= []
  out.halosK ||= []
  const lifts = new Map()
  const n = LIFTS.length
  const put = (key, g, m, c) => B.put(key, g, m, c)
  const sign = (w, h, lines, o, m, kernel = false) => B.sign(w, h, lines, o, m, !!o.both, { kernel })
  const kc = clockCtx(B, out, { kernel: true })

  // non-shadow-casting copies for small sky-lit brass and stone (the city
  // already has a non-shadow bucket for each, so this costs no draw call)
  const putNS = (key, g, m, c) => B.add(key, m ? (g.index ? g.toNonIndexed() : g.clone()).applyMatrix4(m) : g, c, { ol: false, shadow: false })

  // ---------------------------------------------------------------- the cars: instanced (one draw call for all)
  // brass cage, number plates, oak floor and lantern in one mesh (cliff.parts.js)
  const pa = cagePlateAtlas(LIFTS)
  const cage = new THREE.InstancedMesh(mergeGeometries([cageGeometry(), cagePlateGeometry()]), pa.mat, n)
  cage.receiveShadow = true
  const uvr = new Float32Array(n * 4)
  pa.rects.forEach((r, i) => uvr.set(r, i * 4))
  cage.geometry.setAttribute('uvRect', new THREE.InstancedBufferAttribute(uvr, 4))
  cage.frustumCulled = false
  cage.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  cage.name = 'lift-cages'
  root.add(cage)
  const plate = cage
  const _m = new THREE.Matrix4()
  // the tubes' glass: thinner than the shared 'glass' (one face), with a
  // fresnel edge: nearly clear face-on, so riders and the brick read through
  // it, and catching the moon and the gas along its silhouettes, so a tube
  // reads as glass and not as a stack of brass hoops
  const tubeGlass = []
  const glassMat = surfMat({ rough: 0.05, metal: 0.4, env: 1.1, transparent: true, opacity: 0.1, vertexColors: false, color: '#c4d6e4' })
  {
    const prev = glassMat.onBeforeCompile
    glassMat.onBeforeCompile = (sh, r) => {
      prev.call(glassMat, sh, r)
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n float gFr = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 3.0);\n diffuseColor.a = mix(0.05, 0.45, gFr);')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += gFr * vec3(0.05, 0.065, 0.085);')
    }
    const key = glassMat.customProgramCacheKey()
    glassMat.customProgramCacheKey = () => `${key}|fresnel`
  }

  LIFTS.forEach((L, i) => {
    const x = L.x
    station(L)
    const bx = x + (L.group === 'file' ? 2.7 : 2.2)
    booth(L, bx)

    const top = new THREE.Vector3(x, Y.heights, Z.edge - 1.1)
    const bottom = new THREE.Vector3(x, Y.upper, Z.edge + 3.4)
    const lift = {
      n: L.n,
      name: L.name,
      group: L.group,
      x,
      top,
      bottom,
      u: 0,
      _set: false,
      // where the cage floor is for a given u (0 top .. 1 bottom)
      cagePos(u = lift.u) {
        return new THREE.Vector3(x, Y.heights - (Y.heights - Y.upper) * u, CAGE.z)
      },
      set(u) {
        lift.u = Math.max(0, Math.min(1, typeof u === 'object' ? u.u : u))
        lift._set = true
        apply(lift, i)
      },
    }
    lifts.set(L.n, lift)
    A.set(`lift.${L.n}.top`, top, Math.PI)
    A.set(`lift.${L.n}.bottom`, bottom, 0)
    A.set(`concierge.${L.n}`, new THREE.Vector3(bx, Y.heights, -68.9), Math.PI)
    A.set(`booth.${L.n}`, new THREE.Vector3(bx, Y.heights, -66.8), 0)
    A.set(`operator.${L.n}`, new THREE.Vector3(x + 1.85, Y.upper, Z.edge + 3.2), 0)
  })
  function apply(lift, i) {
    const p = lift.cagePos()
    _m.makeTranslation(p.x, p.y, p.z)
    cage.setMatrixAt(i, _m)
    cage.instanceMatrix.needsUpdate = true
  }
  LIFTS.forEach((L, i) => apply(lifts.get(L.n), i))

  // the file lifts' group centre (Dee at the top, Pip below)
  A.set('filelifts.top', new THREE.Vector3(-137, Y.heights, Z.edge - 1.6), Math.PI)
  A.set('filelifts.bottom', new THREE.Vector3(-137, Y.upper, Z.edge + 4), 0)
  A.set('cliff.face', new THREE.Vector3(-137, 27.5, Z.edge), 0)
  A.set('cliff.face.centre', new THREE.Vector3(0, 27.5, Z.edge), 0)

  // ---------------------------------------------------------------- one pneumatic station
  function station(L) {
    const x = L.x
    const cz = CAGE.z
    const H = TUBE_TOP - TUBE_BOT
    // --- the tube: glass, brass bands, the slot rails and wall brackets
    tubeGlass.push(ellShell(TA, TB, TUBE_BOT, H).translate(x, 0, cz))
    // fewer, heavier bands: fittings, not hatching (no shadows: they would only hatch the brick)
    for (let y = TUBE_BOT + 1.6; y < TUBE_TOP - 1.2; y += BAND) putNS('brass', ellBand(TA + 0.04, TB + 0.04, y, 0.08, 12, 4), M(x, 0, cz), C.brass)
    putNS('brass', ellBand(TA + 0.05, TB + 0.05, TUBE_TOP - 0.12, 0.1, 12, 4), M(x, 0, cz), C.brass)
    for (const s of [-1, 1]) {
      const ex = x + s * TEDGE.x
      const ez = cz + TEDGE.z
      put('brass', tbox(0.1, H, 0.1), M(ex, TUBE_BOT + H / 2, ez), C.brass)
      // cast-iron wall brackets holding the tube, three up the face
      for (const y of [24.5, 30.5, 36.5]) {
        put('iron', tbox(0.09, 0.34, ez - W + 0.12), M(ex + s * 0.05, y, (W + ez) / 2 + 0.06), C.iron)
        put('iron', tbox(0.14, 0.12, 0.08), M(ex + s * 0.05, y + 0.2, ez + 0.08), C.iron)
      }
    }
    // an inspection lamp half way up, on the east rail
    {
      const ex = x + 1.78
      put('iron', tbox(0.06, 0.06, 0.4), M(ex, 29.95, W + 0.2), C.iron)
      put('iron', tbox(0.16, 0.24, 0.05), M(ex, 29.95, W + 0.03), C.iron)
      putNS('brass', cyl(0.13, 0.09, 0.08, 8), M(ex, 29.92, W + 0.4), C.brass)
      put('lampK', new THREE.SphereGeometry(0.12, 8, 5), M(ex, 29.75, W + 0.4), C.gas)
      out.halosK.push(new THREE.Vector3(ex, 29.75, W + 0.4))
    }

    // --- the receiving station at the foot (the kernel's end)
    // the bell mouth, the Ring 0 collar over it, two columns down to the floor
    put('brassK', ellShell(TA, TB, TUBE_BOT - 0.42, 0.42, 28, 0.97), M(x, 0, cz), C.brass)
    put('brassK', ellBand(TA + 0.12, TB + 0.12, TUBE_BOT - 0.42, 0.07), M(x, 0, cz), C.brass)
    // the Ring 0 collar: a slim red line round the front of the mouth only
    put('kernel', ellArc(TA + 0.05, TB + 0.05, TUBE_BOT + 0.22, 0.05, -Math.PI / 2, Math.PI / 2, 12, 4), M(x, 0, cz), C.redEnamel)
    for (const s of [-1, 1]) {
      const px = x + s * (TA - 0.2)
      const pz = W + 0.55
      put('ironK', cyl(0.09, 0.11, TUBE_BOT - Y.upper - 0.4, 10), M(px, Y.upper + (TUBE_BOT - Y.upper - 0.4) / 2, pz), C.ironGreen)
      put('brassK', cyl(0.16, 0.18, 0.22, 10), M(px, Y.upper + 0.11, pz), C.brass)
      put('brassK', cyl(0.17, 0.11, 0.2, 10), M(px, TUBE_BOT - 0.52, pz), C.brass)
    }
    // the plates on the hood front: the call, and its privilege
    const fz = cz + TB + 0.16
    put('ironK', tbox(0.06, 0.06, 0.3), M(x, TUBE_BOT + 0.95, fz - 0.15), C.iron)
    sign(1.9, 0.85, [{ t: String(L.n), f: FONTS.didot }, { t: L.name, f: FONTS.gill }], { bg: C.enamelCream, fg: C.navyText, sizes: [130, 56], ppm: 200, radius: 0.18 }, M(x, TUBE_BOT + 0.79, fz + 0.02), true)
    sign(1.12, 0.24, [{ t: 'RING 0 · PRIVILEGED', f: FONTS.gill }], { bg: C.redEnamel, fg: '#f4ead0', ppm: 180, radius: 0.3, rivets: false }, M(x, TUBE_BOT + 0.17, fz + 0.06), true)
    // the station lantern hanging over the cage door
    {
      const z0 = cz + TB * Math.sqrt(1 - (0.82 / TA) ** 2)
      put('ironK', tbox(0.05, 0.05, fz + 0.36 - z0), M(x - 0.82, TUBE_BOT - 0.2, (z0 + fz + 0.36) / 2), C.iron)
    }
    put('ironK', tbox(0.03, 0.3, 0.03), M(x - 0.82, TUBE_BOT - 0.35, fz + 0.33), C.iron)
    put('ironK', new THREE.ConeGeometry(0.2, 0.18, 4), M(x - 0.82, TUBE_BOT - 0.48, fz + 0.33, Math.PI / 4), C.ironGreen)
    put('lampK', cyl(0.14, 0.1, 0.3, 4), M(x - 0.82, TUBE_BOT - 0.72, fz + 0.33, Math.PI / 4), C.gas)
    out.lampsK.push(new THREE.Vector3(x - 0.82, TUBE_BOT - 0.72, fz + 0.33))
    // ... and its pair east of the door: the Ring 0 alarm beacon, dark red
    // glass that lights on the alarm cue (city.alarm)
    {
      const z0 = cz + TB * Math.sqrt(1 - (0.82 / TA) ** 2)
      put('ironK', tbox(0.05, 0.05, fz + 0.36 - z0), M(x + 0.82, TUBE_BOT - 0.2, (z0 + fz + 0.36) / 2), C.iron)
      put('ironK', tbox(0.03, 0.26, 0.03), M(x + 0.82, TUBE_BOT - 0.33, fz + 0.33), C.iron)
      put('brassK', cyl(0.1, 0.12, 0.08, 8), M(x + 0.82, TUBE_BOT - 0.48, fz + 0.33), C.brass)
      B.put('beaconK', new THREE.SphereGeometry(0.12, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.6), M(x + 0.82, TUBE_BOT - 0.6, fz + 0.33, 0, 0, Math.PI), '#ffffff', { shadow: false })
    }
    // a stone threshold before the door; the operator's punch post
    put('stoneK', tbox(2.8, 0.04, 0.5), M(x, Y.upper + 0.02, W + 3.35), C.stoneTrim)
    put('brassK', tbox(2.8, 0.025, 0.06), M(x, Y.upper + 0.045, W + 3.12), C.brass)
    {
      const ox = x + 1.85
      const oz = W + 2.1
      put('ironK', cyl(0.07, 0.1, 1.15, 8), M(ox, Y.upper + 0.58, oz), C.ironGreen)
      put('brassK', tbox(0.34, 0.24, 0.26), M(ox, Y.upper + 1.27, oz), C.brass)
      put('ironK', tbox(0.38, 0.04, 0.3), M(ox, Y.upper + 1.41, oz), C.iron)
      put('brassK', cyl(0.035, 0.035, 0.18, 6), M(ox + 0.08, Y.upper + 1.5, oz), C.brass)
    }

    // --- the station head on the parapet (user space's end)
    const hy = Y.heights
    for (const s of [-1, 1]) {
      const px = x + s * 1.55
      put('stone', tbox(0.42, 0.3, 0.42), M(px, hy + 0.15, HEAD_Z), C.stoneTrim)
      put('iron', cyl(0.1, 0.12, 4.3, 8, 0, true), M(px, hy + 0.3 + 2.15, HEAD_Z), C.ironGreen)
      put('brass', cyl(0.15, 0.15, 0.1, 8, 0, true), M(px, hy + 0.36, HEAD_Z), C.brass)
      put('brass', cyl(0.17, 0.11, 0.2, 8, 0, true), M(px, hy + 4.5, HEAD_Z), C.brass)
    }
    put('iron', tbox(3.5, 0.3, 0.34), M(x, hy + 4.75, HEAD_Z), C.ironGreen)
    put('brass', tbox(3.56, 0.05, 0.38), M(x, hy + 4.61, HEAD_Z), C.brass)
    // the cast-iron arch under the lintel (the plate hangs inside it)
    put('iron', archRing(1.4, 1.52, 0.12, 8), M(x, hy + 3.08, HEAD_Z - 0.06), C.ironGreen)
    // the receiving bonnet over the tube mouth: a brass hood the car docks
    // under, its crown piped back into the head (a pneumatic terminal, no
    // hoist). No shadow: by day it would black out the plate under it.
    {
      // a hollow brass bell just over the docked car's finial, its crown
      // piped back into the head; a small docking lamp burns inside it
      const by = hy + 4.15
      const ba = 1.0
      const bb = 1.12
      const skirt = new THREE.CylinderGeometry(1, 1.06, 0.4, 16, 1, true)
      const dome = new THREE.SphereGeometry(1, 16, 3, 0, Math.PI * 2, 0, Math.PI / 2)
      const mS = M(x, by + 0.2, cz, 0, 0, 0, ba, 1, bb)
      const mD = M(x, by + 0.4, cz, 0, 0, 0, ba, 0.55, bb)
      putNS('brass', skirt, mS, C.brass)
      putNS('brass', dome, mD, C.brass)
      putNS('brass', inside(skirt), mS, '#8a6630')
      putNS('brass', inside(dome), mD, '#8a6630')
      putNS('brass', ellArc(ba * 1.06 + 0.03, bb * 1.06 + 0.03, by + 0.02, 0.05, 0, Math.PI * 2, 16, 3), M(x, 0, cz), '#a88444')
      putNS('brass', ellArc(ba + 0.03, bb + 0.03, by + 0.4, 0.04, 0, Math.PI * 2, 16, 3), M(x, 0, cz), '#a88444')
      put('lamp', new THREE.SphereGeometry(0.11, 8, 5), M(x, by + 0.5, cz), C.gasSmall)
      putNS('brass', cyl(0.11, 0.11, cz - HEAD_Z, 10).rotateX(Math.PI / 2), M(x, by + 0.8, (cz + HEAD_Z) / 2), C.brass)
      putNS('brass', cyl(0.16, 0.16, 0.1, 10).rotateX(Math.PI / 2), M(x, by + 0.8, cz - 0.75), '#a88444')
    }
    // the dome bonnet and the gas lamp on top
    put('brass', new THREE.SphereGeometry(0.4, 10, 4, 0, Math.PI * 2, 0, Math.PI / 2), M(x, hy + 4.9, HEAD_Z), C.brass)
    put('iron', cyl(0.035, 0.035, 0.42, 5), M(x, hy + 5.4, HEAD_Z), C.iron)
    put('iron', cyl(0.17, 0.12, 0.1, 6), M(x, hy + 5.63, HEAD_Z), C.ironGreen)
    put('lamp', cyl(0.15, 0.11, 0.34, 6), M(x, hy + 5.85, HEAD_Z), C.gas)
    out.halosH.push(new THREE.Vector3(x, hy + 5.85, HEAD_Z))
    // the head's alarm beacons, one on each end of the lintel (dark until city.alarm)
    for (const sx of [-1, 1]) {
      put('brass', cyl(0.11, 0.13, 0.08, 8), M(x + sx * 1.55, hy + 4.94, HEAD_Z), C.brass)
      B.put('beaconK', new THREE.SphereGeometry(0.12, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.6), M(x + sx * 1.55, hy + 4.98, HEAD_Z), '#ffffff', { shadow: false })
    }
    put('iron', new THREE.ConeGeometry(0.24, 0.2, 6), M(x, hy + 6.12, HEAD_Z), C.ironGreen)
    out.pools.push({ x, y: hy, z: HEAD_Z - 1.6, r: 5.5, k: 0.42 })
    // the enamel plate, facing the lane: "257 openat"
    // ... and the same plate on its back, facing the Undercliff (two one-sided
    // plates: a both-sided plate's back copy went black by day)
    const hp = { bg: C.enamelCream, fg: C.navyText, sizes: [100, 46], ppm: 200, radius: 0.18 }
    const hl = [{ t: String(L.n), f: FONTS.didot }, { t: L.name, f: FONTS.gill }]
    sign(1.5, 0.85, hl, hp, M(x, hy + 3.7, HEAD_Z - 0.19, Math.PI), false)
    sign(1.5, 0.85, hl, { ...hp, back: false }, M(x, hy + 3.7, HEAD_Z - 0.155), false)
    // the gangplank: brass chequer plate over the coping
    put('brass', tbox(2.2, 0.05, 1.5), M(x, hy + 0.025, W - 0.15), '#a88444')
  }

  // ---------------------------------------------------------------- the clerk's ticket window (libc)
  function booth(L, bx) {
    const z = -68.0
    const hy = Y.heights
    // the oak counter with a brass-railed top
    put('oak', tbox(1.5, 1.04, 1.0), M(bx, hy + 0.52, z), '#8a5a3a')
    put('oak', tbox(1.64, 0.06, 1.14), M(bx, hy + 1.07, z), '#a07048')
    put('brass', tbox(1.66, 0.04, 0.05), M(bx, hy + 1.12, z + 0.56), C.brass)
    put('oak', tbox(1.3, 0.8, 0.03), M(bx, hy + 0.5, z + 0.515), '#6a3e26')
    // the window frame: iron posts, a brass grille above head height, the canopy
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) put('iron', cyl(0.035, 0.04, 1.75, 6), M(bx + sx * 0.76, hy + 1.1 + 0.875, z + sz * 0.5), C.ironGreen)
    put('brass', tbox(1.56, 0.05, 0.05), M(bx, hy + 2.05, z + 0.5), C.brass)
    put('brass', tbox(1.56, 0.05, 0.05), M(bx, hy + 2.38, z + 0.5), C.brass)
    for (let k = -5; k <= 5; k++) put('brass', tbox(0.018, 0.33, 0.018), M(bx + k * 0.135, hy + 2.215, z + 0.5), C.brass)
    put('heights', tbox(1.78, 0.08, 1.4), M(bx, hy + 2.88, z), C.enamelGreen)
    put('heights', tbox(1.7, 0.16, 1.32), M(bx, hy + 2.98, z, 0, 0, 0, 1, 1, 1), C.enamelGreen)
    put('brass', tbox(1.84, 0.04, 1.46), M(bx, hy + 2.84, z), C.brass)
    putNS('brass', new THREE.ConeGeometry(0.07, 0.16, 4), M(bx, hy + 3.14, z), C.brass)
    // the fascia: the wrapper's name
    sign(1.6, 0.4, [{ t: `${L.name}()`, f: FONTS.didot }, { t: 'libc · TICKETS', f: FONTS.gill }], { bg: C.enamelGreen, fg: C.cream, key: C.gold, sizes: [52, 26], ppm: 200, radius: 0.2 }, M(bx, hy + 2.62, z + 0.53))
  }

  // ---------------------------------------------------------------- the wall: piers, blind arches, cornice, iron
  {
    // free stretches of the face (clear of the tubes, and of the switchboard cables at x 85..88)
    const busy = LIFTS.map((L) => [L.x - TA - 0.5, L.x + TA + 0.5])
    busy.push([84.6, 88.4])
    busy.sort((a, b) => a[0] - b[0])
    const free = []
    let x0 = -XW + 0.2
    for (const [a, b] of busy) {
      if (a > x0) free.push([x0, a])
      x0 = Math.max(x0, b)
    }
    free.push([x0, XW - 0.2])
    const piers = []
    for (const [a, b] of free) {
      const len = b - a
      if (len < 2.2) continue
      if (len < 6) {
        piers.push({ x: (a + b) / 2, w: Math.min(1.4, len - 0.4), d: 0.4 })
        continue
      }
      const k = Math.max(1, Math.round((len - 1.4) / 9))
      const step = (len - 1.4) / k
      for (let i = 0; i <= k; i++) piers.push({ x: a + 0.7 + i * step, w: 1.4, d: 0.5, arch: i < k ? step : 0 })
    }
    // slim pilasters between the file tubes (the sign wires drop in front of them, 0.4 off the face)
    const file = LIFTS.filter((L) => L.group === 'file')
    for (let i = 0; i < file.length - 1; i++) piers.push({ x: (file[i].x + file[i + 1].x) / 2, w: 0.9, d: 0.2, slim: true })

    for (const p of piers) {
      const zc = W + p.d / 2
      put('brick', tbox(p.w, Y.heights - 1.2 - Y.upper, p.d), M(p.x, Y.upper + (Y.heights - 1.2 - Y.upper) / 2, zc), '#c9a896')
      // stone quoins on the corners every 1.2 m, a plinth and a cap
      if (!p.slim) {
        for (let y = Y.upper + 1.4; y < Y.heights - 1.6; y += 2.4)
          for (const s of [-1, 1]) put('stone', tbox(0.34, 0.5, p.d + 0.04), M(p.x + s * (p.w / 2 - 0.15), y, zc + 0.02), C.stoneTrim)
        put('stone', tbox(p.w + 0.24, 0.9, p.d + 0.16), M(p.x, Y.upper + 0.45, W + (p.d + 0.16) / 2), C.stoneDark)
      }
      put('stone', tbox(p.w + 0.12, 0.28, p.d + 0.08), M(p.x, Y.heights - 1.32, W + (p.d + 0.08) / 2), C.stoneTrim)
    }
    // blind arches between the piers at the foot: brick infill (darker), stone voussoirs and a keystone
    let nArch = 0
    for (const p of piers) {
      if (!p.arch) continue
      const cx = p.x + p.arch / 2
      const r = p.arch / 2 - 0.7 - 0.02
      if (r < 1) continue
      const spring = Y.upper + 4.4
      put('brick', archPanel(r, spring - Y.upper - 0.9, 0.05, 10), M(cx, spring, W), '#8c6e62')
      // every other arch head glazed: a dim fanlight, the Engine Hall working behind the wall
      if (nArch++ % 2 === 0) {
        const fr = r - 0.08
        put('lampK', new THREE.CircleGeometry(fr, 12, 0, Math.PI), M(cx, spring, W + 0.07), new THREE.Color(0.3, 0.18, 0.08))
        for (let k = 1; k < 6; k++) {
          const a = (k / 6) * Math.PI
          put('ironK', tbox(0.06, fr - 0.55, 0.04), M(cx + Math.cos(a) * (0.55 + (fr - 0.55) / 2), spring + Math.sin(a) * (0.55 + (fr - 0.55) / 2), W + 0.09, 0, 0, a - Math.PI / 2), C.iron)
        }
        put('ironK', archRing(0.45, 0.55, 0.04, 6), M(cx, spring, W + 0.07), C.iron)
        put('ironK', archRing(fr * 0.62, fr * 0.62 + 0.06, 0.04, 10), M(cx, spring, W + 0.07), C.iron)
        put('ironK', tbox(2 * fr, 0.08, 0.05), M(cx, spring + 0.02, W + 0.09), C.iron)
      }
      put('stone', archRing(r, r + 0.42, 0.2, 10), M(cx, spring, W), C.stoneTrim)
      put('stone', tbox(0.5, 0.8, 0.26), M(cx, spring + r + 0.25, W + 0.13), C.stoneTrim)
      for (const s of [-1, 1]) put('stone', tbox(0.5, 0.26, 0.24), M(cx + s * (r + 0.21), spring - 0.13, W + 0.12), C.stoneTrim)
      // a cast-iron grille in the lower arch: the vents of the Engine Hall behind the wall
      for (let k = -3; k <= 3; k++) put('ironK', tbox(0.05, 2.2, 0.05), M(cx + k * 0.32, Y.upper + 2.0, W + 0.08), C.iron)
      put('ironK', tbox(2.3, 0.07, 0.07), M(cx, Y.upper + 3.1, W + 0.08), C.iron)
      put('ironK', tbox(2.3, 0.07, 0.07), M(cx, Y.upper + 0.9, W + 0.08), C.iron)
    }
    // the foot: a stone plinth course along the whole face
    put('stoneK', tbox(2 * XW, 0.85, 0.16), M(0, Y.upper + 0.425, W + 0.08), C.stoneDark)
    // the cornice under the coping, broken round each tube, and its modillions
    const tubes = LIFTS.map((L) => [L.x - TA - 0.08, L.x + TA + 0.08]).sort((a, b) => a[0] - b[0])
    let c0 = -XW
    const runs = []
    for (const [a, b] of tubes) {
      if (a > c0) runs.push([c0, a])
      c0 = Math.max(c0, b)
    }
    runs.push([c0, XW])
    for (const [a, b] of runs) {
      const len = b - a
      const cx = (a + b) / 2
      put('stone', tbox(len, 0.32, 0.24), M(cx, Y.heights - 0.86, W + 0.12), C.stoneTrim)
      put('stone', tbox(len, 0.14, 0.12), M(cx, Y.heights - 1.06, W + 0.06), C.stoneDark)
      for (let x = a + 0.35; x < b - 0.2; x += 1.5) put('stone', tbox(0.16, 0.22, 0.2), M(x, Y.heights - 1.24, W + 0.1), C.stoneTrim)
    }
    // drain heads and downpipes on every other big pier
    piers
      .filter((p) => !p.slim && p.d >= 0.5)
      .forEach((p, i) => {
        if (i % 2) return
        const x = p.x + p.w / 2 + 0.32
        put('iron', tbox(0.42, 0.4, 0.3), M(x, Y.heights - 1.9, W + 0.17), C.iron)
        put('iron', tbox(0.5, 0.06, 0.36), M(x, Y.heights - 1.68, W + 0.18), C.iron)
        put('iron', cyl(0.075, 0.075, Y.heights - 2.1 - Y.upper - 0.5, 6), M(x, Y.upper + 0.5 + (Y.heights - 2.1 - Y.upper - 0.5) / 2, W + 0.16), C.iron)
        for (let y = Y.upper + 3; y < Y.heights - 3; y += 3.2) put('iron', tbox(0.2, 0.08, 0.2), M(x, y, W + 0.12), C.iron)
        put('ironK', tbox(0.2, 0.3, 0.38), M(x, Y.upper + 0.4, W + 0.26, 0, -0.5), C.iron)
      })
    // a bracketed gas lantern on every big pier without a downpipe: they wash
    // the foot of the wall warm (pools set out from the face, so the wash
    // stays off the Heights lane above)
    piers
      .filter((p) => !p.slim && p.d >= 0.5)
      .forEach((p, i) => {
        if (!(i % 2)) return
        const x = p.x
        const z0 = W + p.d
        const y = Y.upper + 3.5
        put('ironK', tbox(0.34, 0.5, 0.06), M(x, y + 0.55, z0 + 0.03), C.ironGreen)
        put('ironK', tbox(0.06, 0.06, 0.72), M(x, y + 0.72, z0 + 0.36), C.ironGreen)
        put('ironK', tbox(0.04, 0.04, 0.8), M(x, y + 0.48, z0 + 0.3, 0, -0.68), C.ironGreen)
        put('ironK', tbox(0.03, 0.18, 0.03), M(x, y + 0.6, z0 + 0.68), C.iron)
        put('ironK', new THREE.ConeGeometry(0.24, 0.2, 4), M(x, y + 0.44, z0 + 0.68, Math.PI / 4), C.ironGreen)
        put('lampK', cyl(0.17, 0.12, 0.36, 4), M(x, y + 0.16, z0 + 0.68, Math.PI / 4), C.gas)
        put('ironK', cyl(0.1, 0.05, 0.1, 4), M(x, y - 0.07, z0 + 0.68, Math.PI / 4), C.ironGreen)
        out.pools.push({ x, y: Y.upper, z: W + 2.6, r: 6.5, k: 0.9 })
      })
    // the great enamel boards on the face, where the camera finds the wall
    const boards = [
      [15, 1.6, 'THE KERNEL · RING 0', 'ADMITTANCE BY PNEUMATIC SYSCALL ONLY', C.enamelGreen, C.gold, [110, 44], -42, 33.2],
      [12, 1.3, 'SYSCALL STATIONS · FILES', 'read · write · openat · unlinkat · statx', C.enamelNavy, C.cream, [100, 46], -183, 33.4],
      [12, 1.3, 'THE BOUNDARY', 'USER SPACE ABOVE · KERNEL BELOW', C.enamelGreen, C.gold, [100, 46], 118, 33.4],
    ]
    for (const [bw, bh, t1, t2, bg, fg, sizes, bx, by] of boards) {
      sign(bw, bh, [{ t: t1, f: FONTS.didot }, { t: t2, f: FONTS.gill }], { bg, fg, sizes, ppm: 60 }, M(bx, by, W + 0.58))
      // two hooded lamps on swan necks over each board, and the light they
      // throw down the face pooling at its foot
      for (const s of [-1, 1]) {
        const lx = bx + s * bw * 0.3
        const ly = by + bh / 2 + 0.55
        put('ironK', tbox(0.3, 0.5, 0.05), M(lx, ly + 0.2, W + 0.6), C.ironGreen)
        put('ironK', tbox(0.07, 0.07, 1.0), M(lx, ly + 0.3, W + 1.1), C.ironGreen)
        put('ironK', tbox(0.05, 0.05, 0.75), M(lx, ly + 0.05, W + 0.9, 0, -0.6), C.ironGreen)
        put('ironK', new THREE.ConeGeometry(0.36, 0.26, 8, 1, true), M(lx, ly + 0.15, W + 1.55), C.ironGreen)
        put('lampK', new THREE.SphereGeometry(0.13, 8, 5), M(lx, ly, W + 1.55), C.gas)
        out.pools.push({ x: lx, y: Y.upper, z: W + 2.4, r: 5.5, k: 0.5 })
      }
    }
  }

  // ---------------------------------------------------------------- the parapet railing
  {
    const hy = Y.heights
    // the parapet railing stands waist-high to the cast (top rail 0.8 m), so
    // a figure "at the railing" seen from over the lip (cold_open b1) reads
    // above it, not behind bars
    const bar = cyl(0.018, 0.018, 0.74, 3, 0, true)
    const spear = new THREE.ConeGeometry(0.045, 0.15, 3, 1, true)
    const lowBar = cyl(0.018, 0.018, 0.33, 3, 0, true)
    const knob = new THREE.ConeGeometry(0.075, 0.16, 4)
    // a straight run of railing from a to b (world xz), posts every ~2.4 m;
    // low: a balustrade under a small figure's eye line (top rail at 0.45, no spears)
    const run = (ax, az, bx, bz, stays = true, low = false) => {
      const len = Math.hypot(bx - ax, bz - az)
      const ry = Math.atan2(-(bz - az), bx - ax)
      const at = (u) => [ax + (bx - ax) * u, az + (bz - az) * u]
      const [cx, cz] = at(0.5)
      const top = low ? 0.45 : 0.8
      put('iron', tbox(len, 0.07, 0.07), M(cx, hy + top, cz, ry), C.iron)
      if (!low) put('iron', tbox(len, 0.05, 0.05), M(cx, hy + 0.68, cz, ry), C.iron)
      put('iron', tbox(len, 0.06, 0.06), M(cx, hy + 0.12, cz, ry), C.iron)
      const nb = Math.floor((len - 0.12) / 0.21)
      for (let k = 0; k <= nb; k++) {
        const [x, z] = at((0.08 + k * 0.21) / len)
        if (low) put('iron', lowBar, M(x, hy + 0.28, z), C.iron)
        else {
          put('iron', bar, M(x, hy + 0.46, z), C.iron)
          put('iron', spear, M(x, hy + 0.9, z), C.iron)
        }
      }
      const np = Math.max(1, Math.round(len / 2.4))
      for (let i = 0; i <= np; i++) {
        const [x, z] = at((0.06 + ((len - 0.12) * i) / np) / len)
        const ph = low ? 0.52 : 0.92
        put('iron', tbox(0.1, ph, 0.1), M(x, hy + ph / 2, z, ry), C.iron)
        put('iron', tbox(0.16, 0.08, 0.16), M(x, hy + ph + 0.02, z, ry), C.iron)
        if (!low) putNS('brass', knob, M(x, hy + 1.04, z, Math.PI / 4), C.brass)
        // a stay back to the coping every third post
        if (stays && i % 3 === 0) put('iron', tbox(0.04, 0.04, 0.55), M(x, hy + 0.36, z + 0.25, 0, 0.9), C.iron)
      }
    }
    // the gates, and a lookout between the 137 and 217 gates (Dee walks to the
    // lip there in house_down: DEE_LIP -129.9, -64.55)
    const look = LIFTS.find((L) => L.n === 137).x + GATE
    const lookE = LIFTS.find((L) => L.n === 217).x - GATE
    const gaps = LIFTS.map((L) => [L.x - GATE, L.x + GATE])
    gaps.push([look - 0.1, lookE + 0.1])
    gaps.sort((a, b) => a[0] - b[0])
    let r0 = -XW + 0.3
    for (const [a, b] of gaps) {
      if (a > r0) run(r0, RAIL_Z, a, RAIL_Z)
      r0 = Math.max(r0, b)
    }
    run(r0, RAIL_Z, XW - 0.3, RAIL_Z)
    // the lookout: a cast-iron balcony over the coping on two console brackets
    {
      const x0 = look + 0.05
      const x1 = lookE - 0.05
      const zf = W + 0.72
      put('iron', tbox(x1 - x0, 0.06, zf - RAIL_Z), M((x0 + x1) / 2, hy + 0.02, (zf + RAIL_Z) / 2), '#2a2a2c')
      // the front a low balustrade, so the hand-off at the lip (house_down) plays over it, not behind bars
      run(x0, zf, x1, zf, false, true)
      run(x0, RAIL_Z + 0.05, x0, zf - 0.05, false)
      run(x1, RAIL_Z + 0.05, x1, zf - 0.05, false)
      for (const x of [x0 + 0.4, x1 - 0.4]) {
        put('iron', tbox(0.08, 1.0, 0.1), M(x, hy - 0.55, W + 0.05), C.iron)
        put('iron', tbox(0.07, 0.07, 1.05), M(x, hy - 0.42, W + 0.36, 0, -0.85), C.iron)
      }
    }
  }

  // ---------------------------------------------------------------- the Syscall Concourse
  {
    const zA = -47.6 // the arcade line
    const K = (k) => k + 'K'
    const ytop = Y.upper + 6.2 // capitals
    const beamY = Y.upper + 7.5
    const cols = []
    for (let j = 0; j <= 21; j++) for (const s of [-1, 1]) cols.push(s * (13.2 + 8.8 * j))
    for (const s of [-1, 1]) cols.push(s * 206.8)
    cols.sort((a, b) => a - b)
    for (const x of cols) {
      put(K('stone'), tbox(0.8, 0.45, 0.8), M(x, Y.upper + 0.225, zA), C.stoneDark)
      put(K('brass'), cyl(0.3, 0.32, 0.14, 8), M(x, Y.upper + 0.52, zA), C.brass)
      put(K('iron'), cyl(0.18, 0.22, ytop - Y.upper - 0.6, 8, 0, true), M(x, Y.upper + 0.6 + (ytop - Y.upper - 0.6) / 2, zA), C.ironGreen)
      put(K('iron'), cyl(0.4, 0.2, 0.42, 8), M(x, ytop + 0.21, zA), C.ironGreen)
      put(K('brass'), cyl(0.24, 0.24, 0.07, 8, 0, true), M(x, ytop - 0.02, zA), C.brass)
      put(K('iron'), tbox(0.86, 0.12, 0.86), M(x, ytop + 0.48, zA), C.ironGreen)
    }
    // the beam, a brass bead, ribs between the columns (segmental arches with roundels)
    for (const s of [-1, 1]) {
      const a = s * 13.2
      const b = s * 206.8
      const cx = (a + b) / 2
      const len = Math.abs(b - a) + 0.9
      // an open lattice girder (two flanges and diagonals), not a solid fascia:
      // the wall and the lit foot stations read through it
      put(K('iron'), tbox(len, 0.1, 0.3), M(cx, beamY + 0.05, zA), C.ironGreen)
      put(K('iron'), tbox(len, 0.1, 0.3), M(cx, beamY + 0.55, zA), C.ironGreen)
      put(K('brass'), tbox(len, 0.04, 0.34), M(cx, beamY + 0.12, zA), C.brass)
      const x0 = Math.min(a, b) - 0.45
      const nd = Math.floor(len / 0.6)
      for (let k = 0; k < nd; k++) {
        const x = x0 + (k + 0.5) * 0.6
        put(K('iron'), tbox(0.05, 0.56, 0.05), M(x, beamY + 0.3, zA, 0, 0, k % 2 ? 0.82 : -0.82), C.ironGreen)
      }
      put(K('iron'), tbox(len, 0.06, 0.4), M(cx, beamY + 0.63, zA), C.ironGreen)
    }
    for (let i = 0; i < cols.length - 1; i++) {
      const a = cols[i]
      const b = cols[i + 1]
      if (a < 0 && b > 0) continue // the board's bay
      const span = b - a
      const cx = (a + b) / 2
      const rise = 1.0
      const R = (span * span) / 4 / (2 * rise) + rise / 2
      const th = Math.asin(span / 2 / R)
      const pts = []
      for (let k = 0; k <= 16; k++) {
        const t = -th + (2 * th * k) / 16
        pts.push(new THREE.Vector3(cx + R * Math.sin(t), ytop + 0.5 + R * Math.cos(t) - (R - rise), zA))
      }
      put(K('iron'), new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 14, 0.09, 4), null, C.ironGreen)
      for (const s of [-1, 1]) put(K('iron'), new THREE.TorusGeometry(0.3, 0.04, 3, 10), M(cx + s * (span / 2 - 1.15), beamY - 0.4, zA), C.ironGreen)
      // a lantern from every other crown
      if (i % 2 === 0) {
        put(K('iron'), tbox(0.03, 0.5, 0.03), M(cx, ytop + 1.25, zA), C.iron)
        put(K('iron'), new THREE.ConeGeometry(0.22, 0.18, 4), M(cx, ytop + 0.98, zA, Math.PI / 4), C.ironGreen)
        put('lampK', cyl(0.15, 0.1, 0.32, 4), M(cx, ytop + 0.74, zA, Math.PI / 4), C.gas)
        out.lampsK.push(new THREE.Vector3(cx, ytop + 0.74, zA))
      }
    }
    // the glass canopy, cantilevered toward the wall on iron brackets
    for (const s of [-1, 1]) {
      const a = s * 13.2
      const b = s * 206.8
      const cx = (a + b) / 2
      const len = Math.abs(b - a) + 0.9
      const z0 = zA - 0.2
      const z1 = zA - 3.0
      const y0 = beamY + 0.72
      const y1 = beamY + 1.25
      const ang = Math.atan2(y1 - y0, z0 - z1)
      const dl = Math.hypot(y1 - y0, z0 - z1)
      tubeGlass.push(tbox(len, 0.03, dl).applyMatrix4(M(cx, (y0 + y1) / 2, (z0 + z1) / 2, 0, ang)))
      put(K('iron'), tbox(len, 0.12, 0.14), M(cx, y1, z1), C.ironGreen)
      for (let x = Math.min(a, b) - 0.4; x <= Math.max(a, b) + 0.4; x += 2.2) put(K('iron'), tbox(0.05, 0.07, dl), M(x, (y0 + y1) / 2 + 0.04, (z0 + z1) / 2, 0, ang), C.iron)
    }
    for (const x of cols) put(K('iron'), tbox(0.08, 0.5, 2.6), M(x, beamY + 0.75, zA - 1.5, 0, -0.2), C.ironGreen)

    // the departures board: the syscall table, split-flap, in a cast-iron frame
    const cv = document.createElement('canvas')
    cv.width = 1024
    cv.height = 512
    const tex = new THREE.CanvasTexture(cv)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = 8
    const boardMat = surfMat({ kernel: true, map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveI: 0.5, vertexColors: false, rough: 0.5, env: 0.4 })
    const by = Y.upper + 5.8
    for (const sx of [-1, 1]) {
      put('stoneK', tbox(0.8, 0.5, 0.8), M(sx * 5.9, Y.upper + 0.25, zA - 0.1), C.stoneDark)
      put('ironK', cyl(0.2, 0.24, 9.2, 12), M(sx * 5.9, Y.upper + 0.5 + 4.6, zA - 0.1), C.ironGreen)
      put('brassK', new THREE.SphereGeometry(0.24, 10, 6), M(sx * 5.9, Y.upper + 9.85, zA - 0.1), C.brass)
    }
    put('ironK', tbox(11.8, 6.2, 0.3), M(0, by, zA - 0.05), C.iron)
    put('brassK', tbox(12.0, 0.14, 0.3), M(0, by + 3.12, zA), C.brass)
    put('brassK', tbox(12.0, 0.14, 0.3), M(0, by - 3.12, zA), C.brass)
    put('ironK', tbox(12.6, 0.5, 0.7), M(0, by + 3.45, zA - 0.2), C.ironGreen)
    put('ironK', archRing(1.3, 1.45, 0.16, 16), M(0, by + 3.7, zA - 0.25), C.ironGreen)
    sign(2.4, 0.9, [{ t: 'SYSCALLS', f: FONTS.didot }, { t: 'dispatch', f: FONTS.gill }], { bg: C.enamelGreen, fg: C.gold, sizes: [90, 50], ppm: 200 }, M(0, by + 4.3, zA - 0.1), true)
    const bm = new THREE.Mesh(new THREE.PlaneGeometry(11, 5.6), boardMat)
    bm.position.set(0, by, -47.38)
    bm.name = 'departures'
    root.add(bm)
    // two hooded lamps on swan necks light it
    for (const sx of [-1, 1]) {
      const lx = sx * 3.6
      put('ironK', tbox(0.06, 0.06, 0.9), M(lx, by + 3.55, zA + 0.3), C.ironGreen)
      put('ironK', new THREE.ConeGeometry(0.3, 0.22, 8), M(lx, by + 3.45, zA + 0.75), C.ironGreen)
      put('lampK', new THREE.SphereGeometry(0.11, 8, 5), M(lx, by + 3.3, zA + 0.75), C.gas)
      out.lampsK.push(new THREE.Vector3(lx, by + 3.3, zA + 0.75))
    }
    const rows = LIFTS.map((L) => [String(L.n), L.name, LIFT_DEST[L.group]])
    let lastKey = null
    const g = cv.getContext('2d')
    const draw = (t) => {
      // which rows are mid-flip this instant (deterministic): a few at a time
      const step = Math.floor(t * 12)
      const slot = Math.floor(t / 1.5)
      const flipping = new Set()
      for (let k = 0; k < 3; k++) {
        const r = Math.floor(hash(slot * 7.3 + k * 1.9) * rows.length)
        const t0 = slot * 1.5 + hash(slot * 3.1 + k) * 0.9
        if (t >= t0 && t < t0 + 0.5) flipping.add(r)
      }
      const key = [...flipping].sort().join(',') + (flipping.size ? `|${step}` : '')
      if (key === lastKey) return
      lastKey = key
      paintTable(g, 1024, 512, rows, flipping, step, hash)
      tex.needsUpdate = true
    }
    draw(0)
    out.departures = { draw }
    A.set('concourse', new THREE.Vector3(0, Y.upper, -55), 0)
    A.set('concourse.board', new THREE.Vector3(0, Y.upper + 5.8, -47.3), 0)

    // the ext4 gauge at the file-lift foot (FREE: 0): a pressure gauge on an iron standard
    {
      const gx = -159
      const gz = -55.5
      const gy = Y.upper + 2.8
      put('stoneK', tbox(0.6, 0.3, 0.6), M(gx, Y.upper + 0.15, gz), C.stoneDark)
      put('ironK', cyl(0.09, 0.12, 2.0, 10), M(gx, Y.upper + 1.2, gz), C.ironGreen)
      put('brassK', cyl(0.06, 0.06, 0.5, 8), M(gx, Y.upper + 2.0, gz + 0.12), C.brass)
      put('brassK', new THREE.TorusGeometry(0.66, 0.07, 6, 32), M(gx, gy, gz + 0.24), C.brass)
      put('ironK', cyl(0.68, 0.68, 0.2, 32).rotateX(Math.PI / 2), M(gx, gy, gz + 0.12), C.iron)
      B.plate(1.3, 1.3, paintGauge, M(gx, gy, gz + 0.235), { circle: true, kernel: true, ppm: 360, back: false })
      tubeGlass.push(new THREE.CircleGeometry(0.64, 32).applyMatrix4(M(gx, gy, gz + 0.28)))
      kc.globe(gx, gy + 0.95, gz + 0.35, 0.09)
      put('ironK', tbox(0.04, 0.04, 0.3), M(gx, gy + 0.95, gz + 0.18), C.iron)
      A.set('ext4.gauge', new THREE.Vector3(gx, Y.upper, gz + 1.0), Math.PI)
    }
    // a stone kerb under the arcade line
    put('stoneK', tbox(2 * XW - 4, 0.04, 1.3), M(0, Y.upper + 0.02, zA), C.stoneTrim)
  }

  // ---------------------------------------------------------------- lines crossing the wall
  {
    const tubeG = (pts, r, rs = 6) => {
      const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal')
      return { c, g: new THREE.TubeGeometry(c, Math.max(24, pts.length * 14), r, rs, false) }
    }
    // a collar every `every` metres along a curve
    const collars = (c, key, r, len, every, color) => {
      const L = c.getLength()
      const q = new THREE.Quaternion()
      const up = new THREE.Vector3(0, 1, 0)
      for (let s = every / 2; s < L; s += every) {
        const u = s / L
        const p = c.getPointAt(u)
        q.setFromUnitVectors(up, c.getTangentAt(u))
        const m = new THREE.Matrix4().compose(p, q, new THREE.Vector3(1, 1, 1))
        put(key, cyl(r, r, len, 8), m, color)
      }
    }
    // switchboard cables: Terminal Row -> down the wall -> the TTY Switch House (gutta-percha, brass ferrules)
    const sb = out.switchboard
    for (let k = 0; k < 3; k++) {
      const a = sb.clone().add(new THREE.Vector3(-0.6 + k * 0.6, 0, 0))
      const b = new THREE.Vector3(76 + k * 1.2, Y.upper + 5.6, 2)
      const { c, g } = tubeG(cliffRoute(a, b, 86 + k * 0.5, { sag: 0.6 }), 0.075)
      put('iron', g, null, '#2a211b')
      collars(c, 'brass', 0.105, 0.14, 2.6, C.brass)
    }
    // cleats where they cross the lip and come off the face
    for (let k = 0; k < 3; k++) {
      put('iron', tbox(0.3, 0.12, 0.5), M(86 + k * 0.5, Y.heights + 0.3, Z.edge - 0.3), C.iron)
      put('iron', tbox(0.24, 0.16, 0.5), M(86 + k * 0.5, Y.upper + 8.4, Z.edge + 0.25), C.iron)
    }
    // the pneumatic line: VFS Plaza -> along the concourse -> the Clock Tower drum
    const PY = Y.upper + 10.2
    const pts = [
      new THREE.Vector3(-118, Y.upper + 3.2, -40),
      new THREE.Vector3(-114, PY - 1.5, -46),
      new THREE.Vector3(-108, PY, -50.6),
      new THREE.Vector3(-60, PY, -50.6),
      new THREE.Vector3(0, PY, -50.6),
      new THREE.Vector3(30, PY, -50.6),
      new THREE.Vector3(36, PY + 0.4, -47.5),
      new THREE.Vector3(38.6, Y.upper + 10.6, -43.4),
    ]
    const { c, g } = tubeG(pts, 0.3, 12)
    put('brassK', g, null, C.brass)
    collars(c, 'brassK', 0.37, 0.2, 3.0, '#a88444')
    for (let x = -104; x < 32; x += 11) {
      if (Math.abs(x) < 7) continue
      put('ironK', cyl(0.11, 0.14, PY - Y.upper - 0.4, 8), M(x, Y.upper + (PY - Y.upper - 0.4) / 2, -50.6), C.ironGreen)
      put('stoneK', tbox(0.5, 0.3, 0.5), M(x, Y.upper + 0.15, -50.6), C.stoneDark)
      put('ironK', new THREE.TorusGeometry(0.38, 0.06, 4, 14, Math.PI).rotateZ(Math.PI), M(x, PY, -50.6), C.ironGreen)
      put('ironK', tbox(0.9, 0.1, 0.16), M(x, PY - 0.42, -50.6), C.ironGreen)
    }
    A.set('pneumatic.vfs', pts[0], 0)
    A.set('pneumatic.drum', pts[pts.length - 1], 0)
  }
  {
    const g = mergeGeometries(tubeGlass.map((t) => { const x = t.index ? t.toNonIndexed() : t; for (const k of Object.keys(x.attributes)) if (!['position', 'normal', 'uv'].includes(k)) x.deleteAttribute(k); return x }), false)
    const m = new THREE.Mesh(g, glassMat)
    m.name = 'tube-glass'
    m.matrixAutoUpdate = false
    m.renderOrder = 1
    root.add(m)
  }
  return { lifts, cage, plate }
}
