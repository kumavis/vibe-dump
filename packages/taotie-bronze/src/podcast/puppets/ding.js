// DING — the heavyweight. A fangding after the Houmuwu ding (src/artifacts/houmuwu-ding.js):
// the same box, rim slab, corner flanges, column legs and tiger handles, but the plain recessed
// field of the front (+Z) wall is replaced by ONE full-wall taotie mask, every part of it a
// separately articulated relief island (rig.js) on a 1.9 mm leiwen ground.
//
// Face space (mm): x from the wall's centre line (+X = the puppet's left), y up from the bottom
// of the wall, z out of the wall.

import * as THREE from 'three'
import { wallPanel, FRAME } from '../vendor/artifacts/houmuwu-ding/wall.js'
import { legPanel, handleOuterPanel, handleEdgePanel, handleRootPanel } from '../vendor/artifacts/houmuwu-ding/parts.js'
import { GROUND } from '../vendor/artifacts/houmuwu-ding/draw.js'
import { Face, buildEye, mouthCavity, bodyRig, pinPatina, poseNode, pivot, resolvePose, FACE_CHANNELS, BODY_CHANNELS, clamp, DEG, BROW_GAIN_CHANNEL, browGainOn, browPose, islandHalo, setIslandBurnish } from './rig.js'

const H = 1330
const LEG_H = 465
const WALL_H = 520
const RIM_H = 58
const RIM_OV = 28
const TOP_W = 1042, TOP_D = 731
const TAPER = { x: 2.2, z: 0.5 }
const WALL_T = 60
const HANDLE = { width: 290, height: H - LEG_H - WALL_H - RIM_H, bar: 84, barTop: 90, depth: 100, radius: 25, aperture: 18, x: 492 }
const LEG = { r: 80, x: 420, z: 260 }

// ---- the mask, face mm (authored for the +X half)
const RELIEF = { motif: 15, boss: 30, groove: 1.5 } // bolder than Houmuwu's 3 mm: the face must read across a room
const EYE = { c: [178, 300], r: 58, h: 36 }
const LIP_Y = 156 // upper-lip band centre
const LIP_W = 26
const JAW_Y = 76 // lower-jaw band centre
const JAW_W = 26
const CORNER = [262, LIP_Y] // mouth-corner hook pivot

const CHANNELS = {
  ...FACE_CHANNELS,
  ...BODY_CHANNELS,
  earL: { min: -1, max: 1, default: 0, doc: 'puppet-left (+X) handle waggles: + splays out, − tips in' },
  earR: { min: -1, max: 1, default: 0, doc: 'puppet-right (−X) handle waggles: + splays out, − tips in' },
  legFL: { min: 0, max: 1, default: 0, doc: 'front-left (+X +Z) leg lifts' },
  legFR: { min: 0, max: 1, default: 0, doc: 'front-right (−X +Z) leg lifts' },
  legBL: { min: 0, max: 1, default: 0, doc: 'back-left (+X −Z) leg lifts' },
  legBR: { min: 0, max: 1, default: 0, doc: 'back-right (−X −Z) leg lifts' },
  browGain: BROW_GAIN_CHANNEL,
}

/** Square-cornered polyline helper (kit fillet + resample), mm. */
const sq = (kit, pts, r = 8) => kit.shapes.resample(kit.shapes.fillet(pts, r), 1.5)

export default {
  id: 'ding',
  name: 'Ding',
  channels: CHANNELS,

  async build(kit, { quality = 1, onProgress = async () => {} } = {}) {
    const t0 = performance.now()
    const q = quality
    const ppmm = 2.4 * q
    const seed = 1939
    const plain = new kit.PatinaMaterial()

    // ---------------------------------------------------------------- body
    const bodyOpts = {
      width: TOP_W, depth: TOP_D, at: 'top', height: WALL_H, taper: TAPER,
      wall: WALL_T, innerRadius: 20, floor: { thickness: 45, round: 30 },
      rim: { kind: 'slab', height: RIM_H, overhang: RIM_OV, inner: 0, round: 5 },
      cast: { seed: 8, sag: 0.0025, rim: 4, wave: 0, waveLength: 120, skew: 0 },
      material: plain, density: 0.32 * Math.sqrt(q), plainDensity: 0.05,
    }
    const layout = kit.fangLayout(bodyOpts)
    await onProgress(0.02, 'face wall')
    const frontCell = layout.sides.front.cells[0][0]
    const front = faceWall(kit, frontCell, { ppmm, seed: seed + 7 })
    await onProgress(0.18, 'back wall')
    const back = wallPanel(kit, layout.sides.back.cells[0][0], { kind: 'long', ppmm, seed })
    await onProgress(0.32, 'end walls')
    const short = wallPanel(kit, layout.sides.right.cells[0][0], { kind: 'short', ppmm, seed: seed + 50 })
    await onProgress(0.42, 'casting walls')
    const body = kit.fangBody({
      ...bodyOpts,
      cells: { front: [[{ relief: front, map: 'true' }]], back: [[{ relief: back, map: 'true' }]], short: [[{ relief: short, map: 'true' }]] },
    })
    body.position.y = LEG_H
    const rig = bodyRig('ding', { halfW: LEG.x + LEG.r, halfD: LEG.z + LEG.r, height: H })
    const model = rig.model
    model.add(body)
    const U = body.userData
    const lift = (p) => p.clone().setY(p.y + LEG_H)

    // ---------------------------------------------------------------- flanges (body: static)
    for (const [i, c] of Object.values(U.corners).entries()) {
      model.add(kit.flange({
        from: lift(c.bottom), to: lift(c.top), out: c.out, height: 30, thickness: 20, embed: 4, taper: 2, bevel: 2.5,
        notches: { shape: 'square', pitch: 40, depth: 0.5, width: 10 }, waver: 0.6, seed: seed + i, material: plain,
      }))
    }
    for (const [i, side] of ['right', 'back', 'left'].entries()) {
      const w = U.walls[side]
      const at = (y) => lift(U.at(side, 0.5, y))
      const yTopFlange = WALL_H - FRAME.topPlain - FRAME.top - 40
      model.add(kit.flange({
        from: at(yTopFlange), to: at(WALL_H), out: w.normal, height: 20, thickness: 24, embed: 3, bevel: 1.8,
        notches: { shape: 'square', pitch: 60, depth: 0.3, width: 7 }, ends: { end: { type: 'beak', length: 10 }, start: 'taper' },
        seed: seed + 10 + i, material: plain,
      }))
      model.add(kit.flange({
        from: at(2), to: at(FRAME.bottom), out: w.normal, height: 18, thickness: 22, embed: 3, bevel: 1.8,
        notches: { shape: 'square', pitch: 25, depth: 0.75, width: 5 }, seed: seed + 20 + i, material: plain,
      }))
    }

    // ---------------------------------------------------------------- legs (each on a hip pivot)
    await onProgress(0.5, 'legs')
    const zone = [252, LEG_H - 2]
    const legOpts = {
      height: LEG_H, radius: LEG.r, taper: 0, entasis: 0, foot: { swell: 3 / LEG.r, height: 157, step: true },
      top: { flare: 0.06, height: 24 }, collar: { from: 246, amount: 7, shoulder: 4 },
      rings: { count: 3, at: 200, width: 8, spacing: 28, height: 3 }, hollow: { wall: 25, open: 'bottom' }, embed: 5,
    }
    const arc = 210
    const lp = kit.legPanelSize({ ...legOpts, zone, arc })
    const legMap = legPanel(kit, lp, { ppmm: 2.2 * q, seed: seed + 100 })
    const legMat = new kit.PatinaMaterial({ relief: legMap })
    const legs = {}
    for (const [i, [name, sx, sz]] of [['FL', 1, 1], ['BL', 1, -1], ['BR', -1, -1], ['FR', -1, 1]].entries()) {
      const facing = (Math.atan2(sx * LEG.x, sz * LEG.z) * 180) / Math.PI
      const leg = kit.columnLeg({
        ...legOpts, material: plain, density: 0.45 * Math.sqrt(q),
        relief: { map: legMap, zone, arc, facing, material: legMat },
        flange: { from: zone[0] + 2, to: zone[1] - 4, height: 32, thickness: 24, embed: 4, bevel: 2.5, part: 'legs', notches: { shape: 'square', pitch: 42, depth: 0.4, width: 12 } },
        cast: { seed: seed + 30 + i, splay: 0.4, length: 0.002, twist: 1 },
      })
      const hip = pivot('leg' + name, model, [sx * LEG.x, LEG_H, sz * LEG.z])
      leg.position.set(0, -LEG_H, 0)
      hip.add(leg)
      hip.userData.dir = [sx, sz]
      legs[name] = hip
    }

    // ---------------------------------------------------------------- handles = ears
    await onProgress(0.6, 'handles')
    const hBase = {
      width: HANDLE.width, height: HANDLE.height, bar: HANDLE.bar, barTop: HANDLE.barTop, depth: HANDLE.depth,
      radius: HANDLE.radius, aperture: { radius: HANDLE.aperture }, lean: 0, embed: 20,
      root: { width: 92, height: RIM_H, rise: 18, outset: 13, inset: 0 },
    }
    const hl = kit.handleLayout(hBase)
    const hp = { ppmm: 2.2 * q, seed: seed + 200 }
    const faces = {
      outer: { relief: handleOuterPanel(kit, hl, { ...hp, bar: HANDLE.bar, barTop: HANDLE.barTop }) },
      edge: { relief: handleEdgePanel(kit, hl, { ppmm: 1.8 * q, seed: seed + 210 }) },
      root: { relief: handleRootPanel(kit, hl, { ...hp, seed: seed + 220, rimH: RIM_H }) },
    }
    const ears = {}
    for (const [nm, sx] of [['L', 1], ['R', -1]]) {
      const hnd = kit.uprightHandle({ ...hBase, faces, density: 0.5 * Math.sqrt(q), cast: { seed: seed + 40 + sx, lean: 0.6, height: 0.004 }, material: plain })
      hnd.rotation.y = (sx * Math.PI) / 2
      const ear = pivot('ear' + nm, model, [sx * HANDLE.x, U.rim.y + LEG_H, 0])
      ear.add(hnd)
      ear.userData.sx = sx
      ears[nm] = ear
    }

    // ---------------------------------------------------------------- the face
    await onProgress(0.68, 'mask')
    const wf = U.walls.front
    const faceOrigin = lift(wf.axis[0])
    const yAxis = wf.axis[1].clone().sub(wf.axis[0]).normalize()
    const zAxis = wf.normal.clone()
    const xAxis = new THREE.Vector3().crossVectors(yAxis, zAxis).normalize()
    const face = new Face(kit, {
      ppmm: 1.9 * q, relief: RELIEF, lineWeight: 2.2, echoInset: 5, carving: 'sparse', eps: 0.8, density: 0.22 * Math.sqrt(q), wobble: 0.5, margin: 5,
    })
    face.root.matrix.makeBasis(xAxis, yAxis, zAxis).setPosition(faceOrigin)
    face.root.matrix.decompose(face.root.position, face.root.quaternion, face.root.scale)
    face.root.userData.rest = { p: face.root.position.clone(), q: face.root.quaternion.clone(), s: face.root.scale.clone() }
    model.add(face.root)
    const parts = buildMask(kit, face, { seed, onProgress })
    // brow legibility (opt-in, with browGain): a soot / dark-inlay halo in the ground round each brow
    parts.halos = { L: islandHalo(face, 'browL', { spread: 11, z: 3.2, strength: 0.72 }), R: islandHalo(face, 'browR', { spread: 11, z: 3.2, strength: 0.72 }) }

    // mouth cavity + glow light
    const cavity = mouthCavity({ maxW: 300, maxH: 140, glowColor: '#ff9440', glowGain: 3.2, depth: 105, gain: 3 })
    cavity.mesh.position.z = face.o.eps * 0.5
    face.root.add(cavity.mesh)
    const glowLight = new THREE.PointLight('#ff9a48', 0, 900, 0)
    glowLight.position.set(0, 120, 70)
    face.root.add(glowLight)
    const bowlLight = new THREE.PointLight('#ff9a48', 0, 900, 0)
    bowlLight.position.set(0, U.rim.y + LEG_H - 140, 0)
    model.add(bowlLight)

    // ---------------------------------------------------------------- pose
    const DEF = resolvePose(CHANNELS, {})
    function setPose(pose = {}) {
      const v = resolvePose(CHANNELS, pose)
      rig.set(v)
      setFace(parts, v, { cavity })
      glowLight.intensity = 2.6 * v.glow
      bowlLight.intensity = 1.6 * v.glow
      for (const [nm, e] of Object.entries(ears)) {
        const a = v['ear' + nm]
        // splay out (+) / tip in (−) about the root, with a little fore-aft rock for life
        poseNode(e, { r: [a * 6 * DEG, 0, -e.userData.sx * a * 24 * DEG], t: [0, Math.abs(a) * 10, 0] })
      }
      for (const [nm, g] of Object.entries(legs)) {
        const a = v['leg' + nm]
        const [sx, sz] = g.userData.dir
        // the foot kicks out along the leg's diagonal and the leg rises a little out of its seat
        const ax = sz * 0.9, az = -sx * 0.5
        poseNode(g, { r: [ax * a * 26 * DEG, 0, az * a * 26 * DEG], t: [0, a * 30, 0] })
      }
    }
    setPose(DEF)

    // ---------------------------------------------------------------- finish
    await onProgress(0.95, 'patina')
    rig.root.traverse((o) => {
      if (o.isMesh && o.material?.isPatinaMaterial) o.castShadow = o.receiveShadow = true
    })
    // legibility: the face wall's sunk leiwen ground carries black paste (as made), the islands stand out
    body.traverse((o) => {
      if (o.isMesh && /^wall-front/.test(o.name)) o.material.userData.boost = { inlay: 0.75, recessDirt: 0.35 }
    })
    for (const [nm, I] of Object.entries(face.islands)) {
      if (I.mesh.material.userData.boost) continue
      // lips and jaws carry the fangs: rubbed brighter so the teeth read as bronze in front of the dark mouth
      I.mesh.material.userData.boost = /^(lip|jaw)/.test(nm) ? { tops: 0.45, wear: 0.35, polish: 0.2 } : { tops: 0.25, wear: 0.1 }
    }
    // the brows can burnish with browGain (worn high relief catching the fire): their boost carries every burnish key
    // (at + 0 unless the gain asks — the same values the shared uniforms hold)
    parts.browBoost = {}
    for (const nm of ['L', 'R']) {
      const boost = face.islands['brow' + nm].mesh.material.userData.boost
      const base = { ...boost }
      setIslandBurnish(boost, base, 0)
      parts.browBoost[nm] = { boost, base }
    }
    const pin = pinPatina(kit, rig.root)
    const materials = [...new Set(pin.materials)]

    // info (rest pose, model space = root space)
    rig.root.updateMatrixWorld(true)
    const box = new THREE.Box3().setFromObject(rig.root)
    const fw = (x, y) => face.root.localToWorld(new THREE.Vector3(x, y, 0)).toArray().map((n) => Math.round(n * 10) / 10)
    const eyeW = fw(EYE.c[0], EYE.c[1])
    const size = box.getSize(new THREE.Vector3())
    const info = {
      height: Math.round(size.y), width: Math.round(size.x), depth: Math.round(size.z),
      face: { center: fw(0, WALL_H / 2), width: TOP_W, height: WALL_H },
      eyeLine: eyeW[1],
      mouth: fw(0, (LIP_Y + JAW_Y) / 2),
      top: [0, Math.round(box.max.y), 0],
      buildMs: Math.round(performance.now() - t0),
    }
    await onProgress(1, 'done')
    return {
      id: 'ding',
      object: rig.root,
      info,
      channels: CHANNELS,
      setPose,
      materials,
      face,
      dispose() {
        rig.root.traverse((o) => {
          if (o.geometry) o.geometry.dispose()
          if (o.material) {
            o.material.alphaMap?.dispose()
            o.material.dispose()
          }
        })
        for (const m of [front, back, short, legMap, ...face.maps, faces.outer.relief, faces.edge.relief, faces.root.relief]) m.dispose?.()
      },
    }
  },
}

// -------------------------------------------------------------------- wall

/** The front wall: leiwen ground, a crest lozenge, ears and claw spirals (static); the mask islands ride on top. */
function faceWall(kit, cell, { ppmm, seed }) {
  const W = cell.wMax, Hh = cell.h
  const panel = new kit.ReliefPanel({ width: W, height: Hh, ppmm, seed })
  const cx = W / 2
  const C = kit.companions
  const P = { style: 'relief', carving: 'sparse', lineWeight: 1.6, echoInset: 3.4, irregularity: 1, seed: 0, relief: { motif: 6, boss: 12, groove: 1 } }
  const half = { x: 0, y: 0, w: cx, h: Hh }
  // author in face mm on the LEFT half of the panel (x mirrored), then mirrorX
  const frame = { rect: half, rot: 0, flip: false, flipY: false, unit: 1, A: 1, H: 1, map: ([x, y], out = [0, 0]) => ((out[0] = cx - x), (out[1] = y), out) }
  frame.pts = (pts) => pts.map((p) => frame.map(p, [0, 0]))
  const S = new C.Sheet(frame, { rng: new kit.Rng(seed), wobble: 0.4 })
  // ear: a big C opening toward the axis, beside the eye
  S.taper(kit.shapes.cScroll([388, 318], 46, { start: 200, sweep: -300, dir: -1, shrink: 0.32, step: 0.8 }), 24, 14, 0.45)
  // claw / leg under the ear: a squared spiral tucked in the lower corner
  S.band(sq(kit, [[318, 214], [478, 214], [478, 28], [352, 28], [352, 112], [430, 112], [430, 70]], 12), 22)
  // crest between the horns: a stepped lozenge on the axis (half)
  S.poly([[0, 438], [34, 470], [0, 506]])
  // side column: a vertical quill row along the arris
  for (let y = 270; y < 480; y += 52) S.band(sq(kit, [[486, y], [486, y + 34], [462, y + 34]], 6), 12)
  C.renderSheet(panel, S, P, { clip: C.rectClip(half) })
  // plain border band along the bottom; the ground is leiwen everywhere else
  panel.raise((ctx) => ctx.fillRect(0, 0, W, 9), { height: 4, shoulder: 1.2 })
  panel.fillGround({ ...GROUND, seed }, { rect: { x: 2, y: 11, w: cx - 2, h: Hh - 13 }, margin: 0.8 })
  panel.mirrorX()
  return panel.bake()
}

// -------------------------------------------------------------------- mask

function buildMask(kit, face, { seed }) {
  const s = kit.shapes
  const pupilMaterial = new THREE.MeshStandardMaterial({ color: '#050403', roughness: 0.3, metalness: 0, envMapIntensity: 0.9 })
  const lidMaterial = new kit.PatinaMaterial()
  const M = { eyes: {}, brows: {}, horns: {}, lips: {}, corners: {}, jaws: {}, nostrils: {} }

  // nose bridge on the axis: one island, ladder-ticked (scrunches with `snout`)
  M.nose = face.node('nose', [0, 300])
  face.island('nose', {
    parent: 'nose', seed: seed + 1,
    draw: (S) => {
      S.band([[0, 214], [0, 420]], 50, 'flat')
      for (let y = 240; y <= 400; y += 26) S.line([[-16, y], [16, y]], 2.2)
    },
  })
  for (const [nm, side] of [['L', 1], ['R', -1]]) {
    const sx = side
    // eye (boss + pupil + lids) and its 臣 socket
    const eye = buildEye(face, { name: nm, side, c: EYE.c, r: EYE.r, h: EYE.h, seed: seed + 3, pupil: { kind: 'dot', w: 30, h: 30 }, pupilMaterial, lidMaterial })
    face.island('socket' + nm, {
      parent: 'eye' + nm, side, seed: seed + 4,
      draw: (S) => {
        const [ex, ey] = EYE.c
        const ring = []
        for (let i = 0; i <= 48; i++) {
          const a = (i / 48) * Math.PI * 2
          ring.push([ex + 84 * Math.cos(a), ey + 70 * Math.sin(a) * (Math.sin(a) > 0 ? 1 : 0.86)])
        }
        S.band(ring, 18)
        // inner canthus hooking down toward the nose, outer canthus running out
        S.taper(sq(kit, [[ex - 86, ey - 6], [52, ey - 14], [44, ey - 52]], 10), 18, 10, 0.4)
        S.taper(sq(kit, [[ex + 80, ey + 14], [ex + 126, ey + 22]], 6), 18, 8, 0.3)
      },
    })
    M.eyes[nm] = eye
    // brow: a heavy arched bar, outer end hooked down
    const brow = face.node('brow' + nm, [sx * 180, 404])
    face.island('brow' + nm, {
      parent: brow.name, side, seed: seed + 5,
      draw: (S) => S.taper(sq(kit, [[56, 392], [150, 410], [262, 408], [314, 388], [322, 352], [304, 344]], 18), 32, 18, 0.5),
    })
    M.brows[nm] = brow
    // horn: a broad C sweeping out and up, curling down at the outer end
    const horn = face.node('horn' + nm, [sx * 70, 448])
    face.island('horn' + nm, {
      parent: horn.name, side, seed: seed + 6,
      draw: (S) => {
        S.taper(s.spline([[40, 440], [180, 452], [330, 460], [420, 486], [470, 480], [484, 446], [462, 424], [438, 432], [444, 450]], 0.6), 40, 16, 0.35)
        S.line(sq(kit, [[70, 452], [300, 462]], 4), 2.2)
      },
    })
    M.horns[nm] = horn
    // nostril scroll
    const nos = face.node('nostril' + nm, [sx * 46, 196])
    face.island('nostril' + nm, {
      parent: nos.name, side, seed: seed + 7,
      draw: (S) => S.taper(s.spline([[6, 212], [64, 212], [86, 196], [80, 174], [58, 168], [50, 182], [60, 190]], 0.7), 22, 12, 0.45),
    })
    M.nostrils[nm] = nos
    // upper lip: a bar from the axis to the mouth corner, two fangs hanging from it
    const lip = face.node('lip' + nm, [0, LIP_Y])
    face.island('lip' + nm, {
      parent: lip.name, side, seed: seed + 8,
      draw: (S) => {
        S.band([[14, LIP_Y], [CORNER[0] - 6, LIP_Y]], LIP_W, 'round')
        S.taper([[112, LIP_Y - 8], [116, LIP_Y - 40], [124, 96]], 30, 6, 0.15)
        S.taper([[44, LIP_Y - 8], [46, 118]], 16, 5, 0.2)
      },
    })
    M.lips[nm] = lip
    // mouth corner: a hook curling down and back in (rotates for smile / frown)
    const cor = face.node('corner' + nm, [sx * CORNER[0], CORNER[1]])
    face.island('corner' + nm, {
      parent: cor.name, side, seed: seed + 9,
      draw: (S) => S.taper(sq(kit, [[CORNER[0] - 2, LIP_Y], [306, LIP_Y], [324, 132], [322, 100], [298, 92], [290, 112]], 14), 26, 14, 0.45),
    })
    M.corners[nm] = cor
    // lower jaw half: a bar along the bottom whose outer end curls up toward the corner; one tusk
    const jaw = face.node('jaw' + nm, [0, JAW_Y])
    face.island('jaw' + nm, {
      parent: jaw.name, side, seed: seed + 10,
      draw: (S) => {
        S.taper(sq(kit, [[10, JAW_Y], [214, JAW_Y], [246, JAW_Y + 10], [258, JAW_Y + 36], [246, JAW_Y + 54], [232, JAW_Y + 46]], 14), JAW_W, 14, 0.6)
        S.taper([[74, JAW_Y + 8], [78, JAW_Y + 34], [84, JAW_Y + 50]], 22, 5, 0.2)
      },
    })
    M.jaws[nm] = jaw
  }
  return M
}

/** Brow acting constants at browGain ≠ 1 (mm, °). Limits: a raised brow tops out 64 mm up (its top stays under the rim
 *  slab), a lowered one 38 mm down (just above the eye boss's crown); the horn rises ≤ 14 mm (its outer curl would pass
 *  under the rim); tilt ≤ 28° (the inner end stops short of the nose bridge). A moving brow lifts 1.6 mm off the face so
 *  where it overlaps a horn or the eye socket it lies on top. */
const BROW_K = { lift: 46, up: 64, down: 38, pull: 14, drop: 10, snout: 8, tilt: 17, tiltMax: 28, lowTip: 9, raiseTip: 5, asymLift: 30, asymRot: 14, hornLift: 24, hornMax: 14, hornTilt: 5, z: 1.6, pop: 5, lid: 0.22, upC: 40, lidC: 0.15 }

/** The face channels → island transforms (pure). */
function setFace(M, v, { cavity }) {
  const sides = [['L', 1], ['R', -1]]
  const j = v.jaw
  const wide = v.mouthWide
  const sm = v.smile
  const tilt = v.browTilt
  // mouth width: wide (ee) stretches the lips out, pucker (oo) pulls everything to the axis
  const kx = wide >= 0 ? 1 + 0.13 * wide : 1 + 0.36 * wide
  const lipUp = 20 * j + 6 * Math.max(0, sm) - 4 * Math.max(0, -sm)
  const jawDown = 58 * j * (wide < 0 ? 1 + 0.25 * -wide : 1)
  for (const [nm, sx] of sides) {
    // eyes
    const squint = Math.max(0, -v.eyeWide)
    const lid = Math.max(v['blink' + nm], 0.42 * squint + 0.12 * Math.max(0, tilt))
    const low = 0.26 * squint + 0.2 * Math.max(0, sm)
    M.eyes[nm].set({ lid, low, gx: v.gazeX, gy: v.gazeY, wide: v.eyeWide })
    // brows: raise / lower; tilt pivots about the brow centre (angry = inner end down), angry pulls in
    const b = v['brow' + nm]
    if (browGainOn(v.browGain)) {
      const B = browPose(v.browGain, { b, bo: v['brow' + (nm === 'L' ? 'R' : 'L')], tilt, snout: v.snout, sx }, BROW_K)
      poseNode(M.brows[nm], B.brow)
      poseNode(M.horns[nm], B.horn)
      if (B.lid > 0) M.eyes[nm].set({ lid: Math.max(lid, Math.min(0.6, lid + B.lid)), low, gx: v.gazeX, gy: v.gazeY, wide: v.eyeWide })
      M.halos?.[nm].set(B.c)
      if (M.browBoost) setIslandBurnish(M.browBoost[nm].boost, M.browBoost[nm].base, B.c)
    } else {
      M.halos?.[nm].set(0)
      if (M.browBoost) setIslandBurnish(M.browBoost[nm].boost, M.browBoost[nm].base, 0)
      poseNode(M.brows[nm], { t: [-sx * 14 * Math.max(0, tilt), 46 * b - 10 * Math.max(0, tilt) - 8 * v.snout, 0], r: [0, 0, sx * tilt * 17 * DEG] })
      poseNode(M.horns[nm], { t: [0, 24 * b, 0], r: [0, 0, sx * (tilt * 5 + b * 5) * DEG] })
    }
    // nostrils flare
    poseNode(M.nostrils[nm], { t: [sx * 12 * v.snout, 12 * v.snout, 0], s: [1 + 0.22 * v.snout, 1 + 0.22 * v.snout, 1] })
    // lips + corners + jaw
    poseNode(M.lips[nm], { t: [0, lipUp, 0], s: [kx, 1, 1], r: [0, 0, sx * (-6 * Math.max(0, -sm) + 2.5 * Math.max(0, sm)) * DEG] })
    poseNode(M.corners[nm], {
      t: [sx * CORNER[0] * (kx - 1) + sx * 10 * j, lipUp + 26 * sm, 0],
      r: [0, 0, sx * (38 * sm + (wide < 0 ? 12 * wide : 0)) * DEG],
      s: wide < 0 ? [1 + 0.15 * wide, 1, 1] : null,
    })
    poseNode(M.jaws[nm], { t: [0, -jawDown, 0], s: [kx, 1, 1], r: [0, 0, sx * (12 * sm + 2 * j) * DEG] })
  }
  poseNode(M.nose, { t: [0, -8 * v.snout, 0], s: [1 + 0.08 * v.snout, 1 - 0.12 * v.snout, 1] })
  // the aperture: from just under the upper lip to just above the dropped jaw, grows with the jaw
  const open = Math.min(1, j / 0.28)
  const top = LIP_Y + lipUp - LIP_W / 2 + 6
  const bottomFull = JAW_Y - jawDown + JAW_W / 2 - 4
  const bottom = top - (top - bottomFull) * (open * (2 - open))
  const halfW = (CORNER[0] - 14) * kx + 10 * j
  cavity.set({ top, bottom, halfW, radius: wide < 0 ? 60 : 26, glow: v.glow, z: 0.4 })
}
