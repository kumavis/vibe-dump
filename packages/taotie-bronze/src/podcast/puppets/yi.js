// YI — quick, gossipy, sharp. A fangyi after the Met's 1974.268.2 (src/artifacts/met-fangyi.js):
// the same flaring box on its notched foot, cushioned hipped lid, roof-knob and toothed flanges,
// but the front (+Z) body wall is ONE big dissolved taotie mask — horn, brow, boss eye, nostril,
// lip, mouth-corner hook and jaw each a separately articulated island on 0.82 mm leiwen. The
// lid keeps its own (inverted) mask and flaps open on a rear hinge: a second, bigger mouth.
//
// Face space (mm): x from the centre flange (+X = the puppet's left), y up from the bottom of the
// body wall (the top of the foot), z out of the wall.

import * as THREE from 'three'
import { renderSheets, leftHalf, Sheet as IslandSheet, rect } from '../vendor/artifacts/met-fangyi/relief.js'
import { mainSheet, friezeSheet, footSheet, lidLongSheet, lidEndSheet, knobLongSheet, knobEndSheet } from '../vendor/artifacts/met-fangyi/decor.js'
import { Face, buildEye, mouthCavity, throatPlate, bodyRig, pinPatina, poseNode, pivot, resolvePose, FACE_CHANNELS, BODY_CHANNELS, DEG, BROW_GAIN_CHANNEL, browGainOn, browPose, islandHalo, setIslandBurnish } from './rig.js'

const H = 254
const FOOT_H = 33
const RIM_Y = 162.2
const LID_Y = 162.8
const W0 = 132.6, D0 = 95.6
const TAPER = 1.4
const WALL_H = RIM_Y - FOOT_H
const WALL = 3
const SKIRT = 4.8
const RISE = 56.5
const CONVEX = -0.5
const RIDGE = 100
const KNOB = { width: 27, depth: 21.7, ridge: 16, rise: 16, skirt: 2.5, post: { height: 10.9, width: 12, depth: 7.2, waist: 0.04 }, embed: 2.6 }
const FLANGE_NOTCH = { shape: 'score', pitch: 4, depth: 0.7, width: 1.2 }
const tanT = Math.tan((TAPER * Math.PI) / 180)

// ---- the mask (face mm, +X half)
const RELIEF = { motif: 2.4, boss: 6, groove: 0.55 }
const EYE = { c: [27, 68.5], r: 13.5, h: 7.5 }
const LIP_Y = 33, LIP_W = 7.5
const JAW_Y = 12, JAW_W = 7
const CORNER = [41, LIP_Y]

const CHANNELS = {
  ...FACE_CHANNELS,
  ...BODY_CHANNELS,
  lid: { min: 0, max: 1, default: 0, doc: 'lid flaps open on its rear hinge (a second, bigger mouth)' },
  lidTilt: { min: -1, max: 1, default: 0, doc: 'lid askew like a tipped hat (+ = lifts on the −X side, tips toward +X)' },
  lidHop: { min: 0, max: 1, default: 0, doc: 'lid jumps straight up' },
  knob: { min: -1, max: 1, default: 0, doc: 'roof-knob wobble (+ = leans toward +X)' },
  browGain: BROW_GAIN_CHANNEL,
}

const sq = (kit, pts, r = 1.5) => kit.shapes.resample(kit.shapes.fillet(pts, r), 0.4)

export default {
  id: 'yi',
  name: 'Yi',
  channels: CHANNELS,

  async build(kit, { quality = 1, onProgress = async () => {} } = {}) {
    const t0 = performance.now()
    const q = Math.max(0.25, quality)
    const ppmm = 8 * Math.sqrt(q)
    const plain = new kit.PatinaMaterial()
    const seed = 19742682
    const panels = {}

    const bodyOpts = {
      width: W0, depth: D0, height: WALL_H, at: 'bottom', taper: { x: TAPER, z: TAPER },
      wall: WALL, floor: { thickness: WALL, round: 2 }, rim: { kind: 'plain', inner: 0.6 },
      foot: {
        height: FOOT_H, flare: -FOOT_H * tanT, thickness: WALL,
        notch: { long: { width: 18, height: 15, shape: 'rect', round: 3 }, short: { width: 15, height: 14.8, shape: 'rect', round: 3 } },
      },
      cast: { seed: 11, sag: 0, wave: 0, rim: 0.5, skew: 0 },
      material: plain, interiorMaterial: new kit.PatinaMaterial({ interior: 1 }), density: 1.25 * Math.sqrt(q),
    }
    const lay = kit.fangLayout(bodyOpts)

    // ---- body panels: the back and ends keep the Met décor; the front is the face wall
    const bodyPanel = (side, s) => {
      const cell = lay.sides[side].cells[0][0]
      const p = new kit.ReliefPanel({ width: cell.w, height: cell.h, ppmm, seed: s })
      const hw = cell.w / 2
      const P = leftHalf(hw, 0)
      const shift = (sheet, dv) => sheet.map(([u, v]) => [u, v + dv])
      renderSheets(kit, p, [
        { sheet: shift(mainSheet(hw, 93.3), 34.4 - FOOT_H), P },
        { sheet: shift(friezeSheet(hw, 28.6), 130.4 - FOOT_H), P },
      ], { seed: s, halfRect: { x: 0, y: 0, w: hw, h: cell.h } })
      return p.bake()
    }
    await onProgress(0.02, 'face wall')
    panels.front = faceWall(kit, lay.sides.front.cells[0][0], { ppmm, seed: seed + 9 })
    await onProgress(0.14, 'back wall')
    panels.back = bodyPanel('back', seed + 1)
    await onProgress(0.24, 'end walls')
    panels.short = bodyPanel('right', seed + 2)

    const footPanel = (side, s) => {
      const f = lay.foot.sides[side]
      const p = new kit.ReliefPanel({ width: f.w, height: FOOT_H, ppmm, seed: s })
      const hw = f.w / 2
      const n = f.notch
      const sheet = footSheet(hw + 0.4, n.w / 2 + 1.6, n.h + 1.6 - 4.4, 27.3).map(([u, v]) => [u, v + 4.4])
      renderSheets(kit, p, [{ sheet, P: leftHalf(hw, 0) }], { seed: s, halfRect: { x: 0, y: 0, w: hw, h: FOOT_H } })
      return p.bake()
    }
    await onProgress(0.34, 'foot')
    panels.footLong = footPanel('front', seed + 3)
    panels.footShort = footPanel('right', seed + 4)

    const sec = kit.fangSection(bodyOpts)(WALL_H)
    const LW = 2 * sec.a, LD = 2 * sec.b
    const lidOpts = { width: LW, depth: LD, rise: RISE, ridge: RIDGE, concave: CONVEX, skirt: { height: SKIRT } }
    const roof = roofModel(LW, LD, RIDGE, RISE, CONVEX, SKIRT)
    const ll = kit.hippedLidLayout(lidOpts)
    await onProgress(0.44, 'lid slopes')
    {
      const f = ll.faces.front
      const p = new kit.ReliefPanel({ width: f.w, height: f.h, ppmm, seed: seed + 5 })
      const halfAt = (s) => roof.level(roof.vOfS(0, s)).a
      renderSheets(kit, p, [{ sheet: lidLongSheet(halfAt, f.h), P: leftHalf(f.w / 2, 0) }], { seed: seed + 5, halfRect: { x: 0, y: 0, w: f.w / 2, h: f.h } })
      panels.lidLong = p.bake()
    }
    await onProgress(0.52, 'lid ends')
    {
      const f = ll.faces.right
      const p = new kit.ReliefPanel({ width: f.w, height: f.h, ppmm, seed: seed + 6 })
      const vOfY = (y) => roof.vOfY(y - LID_Y)
      const sheet = lidEndSheet((y) => roof.level(vOfY(y)).b, (y) => roof.arc(1, vOfY(y)), LID_Y + roof.top)
      renderSheets(kit, p, [{ sheet, P: leftHalf(f.w / 2, 0) }], { seed: seed + 6, halfRect: { x: 0, y: 0, w: f.w / 2, h: f.h } })
      panels.lidEnd = p.bake()
    }
    await onProgress(0.6, 'knob')
    const knobPanel = (w, h, sheetFn, s) => {
      const p = new kit.ReliefPanel({ width: w, height: h, ppmm: Math.max(ppmm, 9), seed: s })
      renderSheets(kit, p, [{ sheet: sheetFn(w, h), P: leftHalf(w / 2, 0) }], {
        seed: s, halfRect: { x: 0, y: 0, w: w / 2, h },
        ground: { pitch: 0.7, line: 0.5, depth: 0.25, roundness: 0.1, jitter: 0.05 },
        carve: { pitch: 0.95, line: 0.44, depth: 0.22, rMax: 1.6, rMin: 0.9, gap: 0.3, margin: 0.3 },
        groove: { width: 0.5, depth: 0.35 },
      })
      return p.bake()
    }
    const kr = roofModel(KNOB.width, KNOB.depth, KNOB.ridge, KNOB.rise, 0, 0)
    panels.knobLong = knobPanel(KNOB.width, kr.arc(0, 1), knobLongSheet, seed + 7)
    panels.knobEnd = knobPanel(KNOB.depth, kr.arc(1, 1), knobEndSheet, seed + 8)

    // ---- body
    await onProgress(0.68, 'casting')
    const rig = bodyRig('yi', { halfW: W0 / 2 - 1, halfD: D0 / 2 - 1, height: H })
    const model = rig.model
    const cellSpec = (relief, map) => [[{ relief, fade: 0.6, map }]]
    const body = kit.fangBody({
      ...bodyOpts,
      cells: { front: cellSpec(panels.front, 'true'), back: cellSpec(panels.back), short: cellSpec(panels.short) },
      foot: { ...bodyOpts.foot, relief: { long: { relief: panels.footLong, density: 1.4 * Math.sqrt(q), fade: 0.6, notchFade: 1.2 }, short: { relief: panels.footShort, density: 1.4 * Math.sqrt(q), fade: 0.6, notchFade: 1.2 } } },
    })
    model.add(body)
    const foot = body.children.find((c) => c.userData.part === 'foot')

    // ---- lid rig: hop → tilt (about the eave it pivots on) → hinge (rear eave) → contents
    const lidHop = pivot('lidHop', model)
    const tilt = pivot('lidTilt', lidHop)
    const tiltI = pivot('lidTilt-inner', tilt)
    const hinge = pivot('lidHinge', tiltI, [0, LID_Y, -LD / 2 - 0.5])
    const lidC = pivot('lidContents', hinge, [0, -LID_Y, LD / 2 + 0.5])
    for (const g of [lidHop, tilt, tiltI, hinge]) g.userData.rigid = false
    const lid = kit.hippedLid({
      ...lidOpts, thickness: 2.6, faces: { long: { relief: panels.lidLong, density: 1.2 * Math.sqrt(q), fade: 0.6 }, short: { relief: panels.lidEnd, density: 1.2 * Math.sqrt(q), fade: 0.6 } },
      seat: { depth: 2, clearance: 0.4, thickness: 2 }, material: plain, density: 1.2 * Math.sqrt(q),
    })
    lid.position.y = LID_Y
    lidC.add(lid)
    const yR = LID_Y + roof.top
    // the lid's underside is the roof of the second mouth: a dark palate just above the eave line
    const palate = throatPlate({ w: LW - 7, h: LD - 7, depth: RISE * 0.75, lipW: 1.6, rim: 6, light: [0, 0.45, 0.9] })
    palate.mesh.rotation.x = Math.PI / 2
    palate.mesh.position.y = LID_Y + 0.6
    lidC.add(palate.mesh)
    const knobP = pivot('knob', lidC, [0, yR, 0])
    const knob = kit.roofKnob({
      width: KNOB.width, depth: KNOB.depth, rise: KNOB.rise, ridge: KNOB.ridge / KNOB.width, skirt: { height: KNOB.skirt },
      post: KNOB.post, embed: KNOB.embed, material: plain, part: 'knob',
      faces: { long: { relief: panels.knobLong, density: 3 * Math.sqrt(q), fade: 0.4 }, short: { relief: panels.knobEnd, density: 3 * Math.sqrt(q), fade: 0.4 } },
    })
    knobP.add(knob)

    // ---- flanges: body ones static, lid ones ride the lid
    await onProgress(0.8, 'flanges')
    let fi = 0
    const F = (o, parent = model) => {
      if (o.comb) {
        const L = o.path ? o.path.length : o.from.distanceTo(o.to)
        o = { ...o, outline: combOutline(L, o.height, o.embed, o.comb), grooves: [] }
      }
      const m = kit.flange({ notches: FLANGE_NOTCH, material: plain, waver: 0.35, seed: seed + (fi++) * 13, ...o })
      parent.add(m)
      return m
    }
    const bc = body.userData.corners, fc = foot.userData.corners
    for (const name of Object.keys(bc)) {
      const B = fc[name].bottom.clone(), T = bc[name].top.clone()
      const at = (y) => B.clone().lerp(T, (y - B.y) / (T.y - B.y))
      F({ from: at(1), to: at(157), out: bc[name].out, height: 7.5, thickness: 4.2, taper: 8, embed: 3, comb: {} })
    }
    for (const side of ['front', 'right', 'back', 'left']) {
      const a = foot.userData.axes[side].bottom.clone(), w = body.userData.walls[side]
      const T = w.axis[1].clone()
      const at = (y) => a.clone().lerp(T, (y - a.y) / (T.y - a.y))
      // the front one stops at the top of the foot: on the face wall the flange is the nose (below)
      F({ from: at(a.y + 0.2), to: at(side === 'front' ? FOOT_H : 161.5), out: w.normal, height: 6.5, thickness: 4.5, taper: 9, embed: 1.6, comb: {} })
    }
    const lidXf = (p) => p.add(new THREE.Vector3(0, LID_Y, 0))
    for (let k = 0; k < 4; k++) {
      F({ path: roof.hipPath(k, lidXf), height: 6, thickness: 4, taper: 7, embed: 2.2, comb: { tab: [3.4, 1.4] } }, lidC)
      F({ path: roof.midPath(k, lidXf, k % 2 === 0 ? 0.975 : roof.vOfY(214 - LID_Y)), height: 6, thickness: 4.5, taper: 8, embed: 1.8, bevel: 0.8, comb: {} }, lidC)
    }
    for (const sx of [-1, 1]) {
      const a = new THREE.Vector3(sx * (KNOB.post.width / 2 + 0.6), yR, 0), b = new THREE.Vector3(sx * RIDGE / 2, yR, 0)
      F({ from: sx > 0 ? a : b, to: sx > 0 ? b : a, out: new THREE.Vector3(0, 1, 0), height: 6.2, thickness: 5, taper: 4, embed: 2.6, notches: { shape: 'square', pitch: 5.4, depth: 0.55, width: 1.5 } }, lidC)
    }

    // ---- the face
    await onProgress(0.86, 'mask')
    const wf = body.userData.walls.front
    const yAxis = wf.axis[1].clone().sub(wf.axis[0]).normalize()
    const zAxis = wf.normal.clone()
    const xAxis = new THREE.Vector3().crossVectors(yAxis, zAxis).normalize()
    const face = new Face(kit, { ppmm: 7 * Math.sqrt(q), relief: RELIEF, lineWeight: 0.6, echoInset: 1.15, carving: 'sparse', eps: 0.12, density: 1.1 * Math.sqrt(q), wobble: 0.08, margin: 1.2 })
    face.root.matrix.makeBasis(xAxis, yAxis, zAxis).setPosition(wf.axis[0])
    face.root.matrix.decompose(face.root.position, face.root.quaternion, face.root.scale)
    face.root.userData.rest = { p: face.root.position.clone(), q: face.root.quaternion.clone(), s: face.root.scale.clone() }
    model.add(face.root)
    const M = buildMask(kit, face, { seed, plain, F })
    // brow legibility (opt-in, with browGain): a soot / dark-inlay halo in the ground round each brow
    M.halos = { L: islandHalo(face, 'browL', { spread: 2, z: 0.06, strength: 0.7 }), R: islandHalo(face, 'browR', { spread: 2, z: 0.06, strength: 0.7 }) }

    const cavity = mouthCavity({ maxW: 50, maxH: 30, glowColor: '#ff9440', glowGain: 3.2 })
    face.root.add(cavity.mesh)
    const glowLight = new THREE.PointLight('#ff9a48', 0, 220, 0)
    glowLight.position.set(0, 26, 16)
    face.root.add(glowLight)
    // the vessel's inside, seen when the lid opens: a dark throat just under the rim, and its glow
    const inner = body.userData.rim.inner
    const throat = throatPlate({ w: inner.a * 2 - 0.4, h: inner.b * 2 - 0.4, depth: RIM_Y - FOOT_H - 4, rim: 10, light: [0, -0.35, 0.95] })
    throat.mesh.rotation.x = -Math.PI / 2
    throat.mesh.position.y = RIM_Y - 0.5
    model.add(throat.mesh)
    const bowlLight = new THREE.PointLight('#ff9a48', 0, 260, 0)
    bowlLight.position.set(0, RIM_Y - 4, 0)
    model.add(bowlLight)

    // ---- pose
    function setPose(pose = {}) {
      const v = resolvePose(CHANNELS, pose)
      rig.set(v)
      setFace(M, v, { cavity })
      // lid: hop, tilt (pivot on the eave it tips over), flap open on the rear hinge
      poseNode(lidHop, { t: [0, v.lidHop * 0.22 * H + v.lid * 2, 0] })
      const ex = v.lidTilt >= 0 ? LW / 2 : -LW / 2
      tilt.position.set(ex, LID_Y, 0)
      tilt.rotation.set(0, 0, -v.lidTilt * 22 * DEG)
      tiltI.position.set(-ex, -LID_Y, 0)
      poseNode(hinge, { r: [-v.lid * 78 * DEG, 0, 0] })
      poseNode(knobP, { r: [0, 0, -v.knob * 28 * DEG] })
      const open = Math.max(v.lid, v.lidHop * 0.6, Math.abs(v.lidTilt) * 0.5)
      throat.mat.uniforms.uGlow.value = v.glow * (0.35 + 0.65 * Math.min(1, open * 3))
      palate.mat.uniforms.uGlow.value = 0.6 * v.glow * Math.min(1, open * 3)
      glowLight.intensity = 0.9 * v.glow
      bowlLight.intensity = 1.2 * v.glow * Math.min(1, open * 3)
    }
    setPose({})

    await onProgress(0.95, 'patina')
    body.traverse((o) => {
      if (o.isMesh && /^wall-front/.test(o.name)) o.material.userData.boost = { inlay: 0.7, recessDirt: 0.3 }
    })
    for (const [nm, I] of Object.entries(face.islands)) {
      if (I.mesh.material.userData.boost) continue
      // lips and jaws carry the fangs: rubbed brighter so the teeth read as bronze in front of the dark mouth
      I.mesh.material.userData.boost = /^(lip|jaw)/.test(nm) ? { tops: 0.45, wear: 0.35, polish: 0.2 } : { tops: 0.25, wear: 0.1 }
    }
    // the brows can burnish with browGain (worn high relief catching the fire): their boost carries every burnish key
    // (at + 0 unless the gain asks — the same values the shared uniforms hold)
    M.browBoost = {}
    for (const nm of ['L', 'R']) {
      const boost = face.islands['brow' + nm].mesh.material.userData.boost
      const base = { ...boost }
      setIslandBurnish(boost, base, 0)
      M.browBoost[nm] = { boost, base }
    }
    rig.root.traverse((o) => {
      if (o.isMesh && o.material?.isPatinaMaterial) o.castShadow = o.receiveShadow = true
    })
    const pin = pinPatina(kit, rig.root)
    const materials = [...new Set(pin.materials)]

    rig.root.updateMatrixWorld(true)
    const box = new THREE.Box3().setFromObject(rig.root)
    const fw = (x, y) => face.root.localToWorld(new THREE.Vector3(x, y, 0)).toArray().map((n) => Math.round(n * 10) / 10)
    const size = box.getSize(new THREE.Vector3())
    const info = {
      height: Math.round(size.y), width: Math.round(size.x), depth: Math.round(size.z),
      face: { center: fw(0, WALL_H / 2), width: Math.round(LW), height: Math.round(WALL_H) },
      eyeLine: fw(EYE.c[0], EYE.c[1])[1],
      mouth: fw(0, (LIP_Y + JAW_Y) / 2),
      top: [0, Math.round(box.max.y * 10) / 10, 0],
      lidMouth: [0, LID_Y, Math.round(LD / 2)],
      buildMs: Math.round(performance.now() - t0),
    }
    await onProgress(1, 'done')
    return {
      id: 'yi', object: rig.root, info, channels: CHANNELS, setPose, materials, face,
      dispose() {
        rig.root.traverse((o) => {
          if (o.geometry) o.geometry.dispose()
          if (o.material) { o.material.alphaMap?.dispose(); o.material.dispose() }
        })
        for (const m of [...Object.values(panels), ...face.maps]) m.dispose?.()
      },
    }
  },
}

// -------------------------------------------------------------------- wall

/** Face wall: a plain frame flush with the island tops round one leiwen field; two static C islands at the outer edge. */
function faceWall(kit, cell, { ppmm, seed }) {
  const W = cell.wMax, Hh = cell.h
  const p = new kit.ReliefPanel({ width: W, height: Hh, ppmm, seed })
  const hw = W / 2
  const u1 = hw - 3.3
  const S = new IslandSheet()
  S.island({ pts: rect(52.5, 46, u1 - 0.8, 66), r: 3, rim: 1.1, spiral: { at: [52.5, 51], heading: 0, lead: 2.2, dir: 1, size: [8, 6], pitch: 2.2, turns: 1.5, r: 0.9 } })
  S.island({ pts: rect(52.5, 4, u1 - 0.8, 26), r: 3, rim: 1.1, spiral: { at: [52.5, 20], heading: 0, lead: 2.2, dir: -1, size: [10, 6], pitch: 2.2, turns: 1.5, r: 0.9 } })
  S.field(rect(3.2, 1.8, u1, Hh - 2.2))
  renderSheets(kit, p, [{ sheet: S, P: leftHalf(hw, 0) }], { seed, halfRect: { x: 0, y: 0, w: hw, h: Hh } })
  return p.bake()
}

// -------------------------------------------------------------------- mask

function buildMask(kit, face, { seed, plain, F }) {
  const s = kit.shapes
  const pupilMaterial = new THREE.MeshStandardMaterial({ color: '#050403', roughness: 0.3, metalness: 0, envMapIntensity: 0.9 })
  const lidMaterial = new kit.PatinaMaterial()
  const M = { eyes: {}, brows: {}, horns: {}, lips: {}, corners: {}, jaws: {}, nostrils: {} }
  const V = (x, y, z = 0) => new THREE.Vector3(x, y, z)
  const nose = (parent, y0, y1, dy) =>
    F({ from: V(0, y0 - dy), to: V(0, y1 - dy), out: V(0, 0, 1), height: 6.5, thickness: 4.5, taper: 9, embed: 1.6, comb: {} }, parent)
  // the centre flange is the nose: static above the lip, then a lip segment and a jaw segment
  M.nose = face.node('nose', [0, 44])
  nose(M.nose, 40.5, WALL_H - 0.7, 44)
  for (const [nm, side] of [['L', 1], ['R', -1]]) {
    const sx = side
    const eye = buildEye(face, { name: nm, side, c: EYE.c, r: EYE.r, h: EYE.h, seed: seed + 3, ppmm: 12, pupil: { kind: 'slit', w: 17.5, h: 7.2 }, pupilMaterial, lidMaterial })
    face.island('socket' + nm, {
      parent: 'eye' + nm, side, seed: seed + 4,
      draw: (S) => {
        const [ex, ey] = EYE.c
        S.band(sq(kit, [[ex - 17, ey - 14.5], [ex + 17, ey - 14.5], [ex + 17, ey + 15], [ex - 17, ey + 15], [ex - 17, ey - 14.5]], 6.5), 3.2)
        S.taper(sq(kit, [[ex + 17, ey - 4], [ex + 23.5, ey - 4], [ex + 23.5, ey - 12]], 1.5), 3.4, 2, 0.4)
      },
    })
    M.eyes[nm] = eye
    const brow = face.node('brow' + nm, [sx * 27, 92.5])
    face.island('brow' + nm, {
      parent: brow.name, side, seed: seed + 5,
      draw: (S) => S.taper(sq(kit, [[8, 90], [26, 93.5], [44, 93], [49, 87], [48.5, 81]], 2.5), 7, 4.2, 0.5),
    })
    M.brows[nm] = brow
    const horn = face.node('horn' + nm, [sx * 20, 108])
    face.island('horn' + nm, {
      parent: horn.name, side, seed: seed + 6,
      draw: (S) => {
        S.band(sq(kit, [[9, 100], [9, 120], [54, 120], [54, 99], [38, 99], [38, 111]], 3.5), 8.5)
        for (let x = 16; x < 50; x += 5) S.line([[x, 122.5], [x, 119.5]], 0.6)
      },
    })
    M.horns[nm] = horn
    const nos = face.node('nostril' + nm, [sx * 12, 46])
    face.island('nostril' + nm, {
      parent: nos.name, side, seed: seed + 7,
      draw: (S) => S.taper(s.spline([[5, 52], [17, 52], [21, 47], [19, 42], [14, 41], [13, 45]], 0.6), 5, 3, 0.45),
    })
    M.nostrils[nm] = nos
    const lip = face.node('lip' + nm, [0, LIP_Y])
    face.island('lip' + nm, {
      parent: lip.name, side, seed: seed + 8,
      draw: (S) => {
        S.band([[5, LIP_Y], [CORNER[0] - 2, LIP_Y]], LIP_W, 'round')
        S.taper([[15, LIP_Y - 2], [16, 23]], 5.5, 1.6, 0.2)
      },
    })
    M.lips[nm] = lip
    const cor = face.node('corner' + nm, [sx * CORNER[0], CORNER[1]])
    face.island('corner' + nm, {
      parent: cor.name, side, seed: seed + 9,
      draw: (S) => S.taper(sq(kit, [[CORNER[0] - 1, LIP_Y], [47, LIP_Y], [50.5, 26], [49.5, 18.5], [44.5, 17], [43, 21.5]], 2.2), 7, 3.6, 0.45),
    })
    M.corners[nm] = cor
    const jaw = face.node('jaw' + nm, [0, JAW_Y])
    face.island('jaw' + nm, {
      parent: jaw.name, side, seed: seed + 10,
      draw: (S) => {
        S.taper(sq(kit, [[4.5, JAW_Y], [34, JAW_Y], [40, JAW_Y + 3], [42, JAW_Y + 10], [38.5, JAW_Y + 14]], 2.5), JAW_W, 4, 0.6)
        S.taper([[21, JAW_Y + 2], [22, JAW_Y + 10]], 5, 1.5, 0.2)
      },
    })
    M.jaws[nm] = jaw
  }
  // flange segments riding the lip and the jaw (at rest they continue the nose unbroken)
  nose(face.nodes.lipL, JAW_Y + JAW_W / 2 + 0.2, 40.3, LIP_Y)
  nose(face.nodes.jawL, 0.3, JAW_Y + JAW_W / 2, JAW_Y)
  return M
}

/** Brow acting constants at browGain ≠ 1 (mm, °). Limits: raised ≤ 20 mm (under the rim with the horn), lowered
 *  ≤ 8 mm (its lower edge stops at the eye boss's crown; the lid closes instead), horn ≤ 4.5 mm up (the rim), tilt ≤ 30°.
 *  A moving brow lifts 0.25 mm off the face so it lies on top of a horn / socket it overlaps. */
const BROW_K = { lift: 14, up: 20, down: 8, pull: 3, drop: 2, snout: 1.5, tilt: 17, tiltMax: 30, lowTip: 12, raiseTip: 4, asymLift: 8, asymRot: 12, hornLift: 7.5, hornMax: 4.5, hornTilt: 5, z: 0.25, pop: 0.8, lid: 0, upC: 13, lidC: 0.12 }

function setFace(M, v, { cavity }) {
  const j = v.jaw, wide = v.mouthWide, sm = v.smile, tilt = v.browTilt
  const kx = wide >= 0 ? 1 + 0.14 * wide : 1 + 0.36 * wide
  const lipUp = 4.5 * j + 1.4 * Math.max(0, sm) - 1 * Math.max(0, -sm)
  const jawDown = 13 * j * (wide < 0 ? 1 + 0.25 * -wide : 1)
  for (const [nm, sx] of [['L', 1], ['R', -1]]) {
    const squint = Math.max(0, -v.eyeWide)
    const lid = Math.max(v['blink' + nm], 0.42 * squint + 0.12 * Math.max(0, tilt) + 0.3 * Math.max(0, -v['brow' + nm]))
    const low = 0.26 * squint + 0.2 * Math.max(0, sm)
    M.eyes[nm].set({ lid, low, gx: v.gazeX, gy: v.gazeY, wide: v.eyeWide })
    const b = v['brow' + nm]
    if (browGainOn(v.browGain)) {
      const B = browPose(v.browGain, { b, bo: v['brow' + (nm === 'L' ? 'R' : 'L')], tilt, snout: v.snout, sx }, BROW_K)
      if (B.lid > 0) M.eyes[nm].set({ lid: Math.min(0.7, lid + B.lid), low, gx: v.gazeX, gy: v.gazeY, wide: v.eyeWide })
      poseNode(M.brows[nm], B.brow)
      poseNode(M.horns[nm], B.horn)
      M.halos?.[nm].set(B.c)
      if (M.browBoost) setIslandBurnish(M.browBoost[nm].boost, M.browBoost[nm].base, B.c)
    } else {
      M.halos?.[nm].set(0)
      if (M.browBoost) setIslandBurnish(M.browBoost[nm].boost, M.browBoost[nm].base, 0)
      // a lowered brow also tips its inner end down (and squints its eye); a raised one arches: one-brow asymmetry reads
      poseNode(M.brows[nm], { t: [-sx * 3 * Math.max(0, tilt), 14 * b - 2 * Math.max(0, tilt) - 1.5 * v.snout, 0], r: [0, 0, sx * (tilt * 17 + 12 * Math.max(0, -b) - 4 * Math.max(0, b)) * DEG] })
      poseNode(M.horns[nm], { t: [0, 6 * b + 3.5 * Math.max(0, b), 0], r: [0, 0, sx * (tilt * 5 + b * 5) * DEG] })
    }
    poseNode(M.nostrils[nm], { t: [sx * 2.5 * v.snout, 2.5 * v.snout, 0], s: [1 + 0.22 * v.snout, 1 + 0.22 * v.snout, 1] })
    poseNode(M.lips[nm], { t: [0, lipUp, 0], s: [kx, 1, 1], r: [0, 0, sx * (-6 * Math.max(0, -sm) + 2.5 * Math.max(0, sm)) * DEG] })
    poseNode(M.corners[nm], {
      t: [sx * CORNER[0] * (kx - 1) + sx * 2 * j, lipUp + 5.2 * sm, 0],
      r: [0, 0, sx * (38 * sm + (wide < 0 ? 12 * wide : 0)) * DEG],
      s: wide < 0 ? [1 + 0.15 * wide, 1, 1] : null,
    })
    poseNode(M.jaws[nm], { t: [0, -jawDown, 0], s: [kx, 1, 1], r: [0, 0, sx * (12 * sm + 2 * j) * DEG] })
  }
  poseNode(M.nose, { t: [0, -1.2 * v.snout, 0] })
  const open = Math.min(1, j / 0.28)
  const top = LIP_Y + lipUp - LIP_W / 2 + 1.5
  const bottomFull = JAW_Y - jawDown + JAW_W / 2 - 1
  const bottom = top - (top - bottomFull) * (open * (2 - open))
  const halfW = (CORNER[0] - 3) * kx + 2 * j
  cavity.set({ top, bottom, halfW, radius: wide < 0 ? 12 : 5, glow: v.glow, z: 0.06 })
}

function combOutline(L, H, embed, { pitch = 4, w = 1.2, depth = 0.7, hook = 1.1, tab = null } = {}) {
  const D = depth * H
  const n = Math.max(2, Math.round(L / pitch))
  const seg = L / n
  const pts = [[0, -embed], [L, -embed], [L, H - 0.9], [L - 0.9, H]]
  for (let k = n - 1; k >= 1; k--) {
    const c = k * seg
    const hk = Math.min(hook, seg - w - 1.2)
    pts.push([c + w / 2, H], [c + w / 2, H - D], [c - w / 2 - hk, H - D], [c - w / 2 - hk, H - D + w], [c - w / 2, H - D + w], [c - w / 2, H])
  }
  if (tab) {
    const [tl, te] = tab
    pts.push([Math.min(tl, seg - w / 2 - 0.2), H], [Math.min(tl, seg - w / 2 - 0.2), H + te], [0, H + te])
  } else pts.push([0.6, H], [0, H - 0.6])
  return pts
}

/**
 * Replica of the kit's hipped-roof loft (lid.js resolveRoof), so the lid décor can be authored
 * in world heights and the lid flanges can follow the CONVEX hips and midlines as curved paths.
 */
function roofModel(W, D, ridge, rise, c, y0) {
  const A = W / 2, B = D / 2
  const rh = Math.min((ridge <= 1 ? ridge * W : ridge) / 2, A - 1e-3)
  const g = (v) => (1 - c) * v + c * v * v
  const dg = (v) => (1 - c) + 2 * c * v
  const level = (v) => ({ a: A + (rh - A) * v, b: B * (1 - v), y: y0 + rise * g(v) })
  const N = 48
  const arcF = [0], arcS = [0]
  for (let i = 1; i <= N; i++) {
    const p = level((i - 1) / N), qq = level(i / N)
    arcF.push(arcF[i - 1] + Math.hypot(qq.b - p.b, qq.y - p.y))
    arcS.push(arcS[i - 1] + Math.hypot(qq.a - p.a, qq.y - p.y))
  }
  const arc = (k, v) => {
    const t = k % 2 === 0 ? arcF : arcS
    const f = Math.min(N, Math.max(0, v * N)), i = Math.min(N - 1, Math.floor(f))
    return t[i] + (t[i + 1] - t[i]) * (f - i)
  }
  const invert = (fn, target) => {
    let lo = 0, hi = 1
    for (let i = 0; i < 40; i++) {
      const m = (lo + hi) / 2
      if (fn(m) < target) lo = m
      else hi = m
    }
    return (lo + hi) / 2
  }
  const SN = [[0, 0, 1], [1, 0, 0], [0, 0, -1], [-1, 0, 0]]
  const ST = [[1, 0, 0], [0, 0, -1], [-1, 0, 0], [0, 0, 1]]
  const point = (k, v, s) => {
    const L = level(v)
    const even = k % 2 === 0
    const Dd = even ? L.b : L.a, Hh = even ? L.a : L.b
    const x = (2 * s - 1) * Hh
    return new THREE.Vector3(SN[k][0] * Dd + ST[k][0] * x, L.y, SN[k][2] * Dd + ST[k][2] * x)
  }
  const normal = (k, v) => {
    const h = rise * dg(v)
    const up = k % 2 === 0 ? B : A - rh
    return new THREE.Vector3(SN[k][0] * h, up, SN[k][2] * h).normalize()
  }
  const path = (pts, outs) => {
    const cum = [0]
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + pts[i].distanceTo(pts[i - 1]))
    const L = cum[cum.length - 1]
    return {
      isPath: true, length: L,
      frame(s) {
        let i = 1
        while (i < pts.length - 1 && cum[i] < s) i++
        const t = (s - cum[i - 1]) / (cum[i] - cum[i - 1] || 1)
        const p = pts[i - 1].clone().lerp(pts[i], t)
        const d = pts[i].clone().sub(pts[i - 1]).normalize()
        const tt = Math.min(1, Math.max(0, t))
        const n = outs[i - 1].clone().lerp(outs[i], tt)
        n.addScaledVector(d, -n.dot(d)).normalize()
        const b = new THREE.Vector3().crossVectors(d, n)
        return { p, n, d, b }
      },
    }
  }
  const M = 40
  return {
    A, B, rh, top: y0 + rise, level, arc,
    vOfS: (k, s) => invert((v) => arc(k, v), s),
    vOfY: (y) => invert((v) => level(v).y, y),
    hipPath(k, xf) {
      const pts = [], outs = []
      for (let i = 0; i <= M; i++) {
        const v = i / M
        pts.push(xf(point(k, v, 1)))
        outs.push(normal(k, v).add(normal((k + 1) % 4, v)).normalize())
      }
      return path(pts, outs)
    },
    midPath(k, xf, vEnd = 1) {
      const pts = [], outs = []
      for (let i = 0; i <= M; i++) {
        const v = (i / M) * vEnd
        pts.push(xf(point(k, v, 0.5)))
        outs.push(normal(k, v))
      }
      return path(pts, outs)
    },
  }
}
