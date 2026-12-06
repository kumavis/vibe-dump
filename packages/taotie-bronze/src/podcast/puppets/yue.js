// THE AXE (cast id `yue`) — the court's enforcer, after the Yachou yue 亚醜钺 (Shandong Museum;
// src/artifacts/yachou-yue*, upstream commit in src/kit-next/PROVENANCE.md). A pierced bronze plate
// whose whole blade is a grinning face. Built on kit-next (plate() + the upstream patina), side by
// side with DING and YI on src/kit.
//
// The face is the object, so the moving parts are cut out of the plate itself: the jaw (lower teeth
// and lower lip, in two halves for the grin), both brows (each carrying its own through-slit) and the
// nose are separate kit-next plate() pieces that read the SAME face ReliefMap at the same plate
// coordinates, so at rest the plate is exactly the museum object. Behind every opening a moving piece
// can uncover sits a dark bronze backing (hidden at rest, so the openwork still shows whatever is
// behind it). The ring eyes are holes: behind each sits an eyeball (rubbed-bright bronze sphere with a
// dark pupil) and a pair of lid shells — gaze, blink and eyeWide happen inside the holes.
//
// STAGE SCALE. The real blade is 327 mm tall (info.trueHeight). On stage the whole head — blade, haft,
// lashings, tassel — is built at STAGE_SCALE = 2.3× (≈ 750 mm of blade), so that beside a 1.33 m
// cauldron his face is a face and not a tag: comedy beats truth here, and it is documented, not hidden.
// He stays narrower and lighter than either vessel: a blade among boxes. The standard (stone block,
// lacquered pole, bronze fittings) is built at stage size and puts his eye line near DING's.
//
// Mount (museum + parade standard): a stone block, a lacquered pole, a horizontal haft through the
// tang (lashed through the two slots, as the yue was hafted), a red tassel at the haft's end.
//
// Stage patina: STAGE_LOOK — a mid-value blue-green in the family of DING's and YI's, bronze showing
// through on everything raised; the teeth worn bright (bronze tooth caps) and a clean bright line along
// the cutting edge; amber eyeballs with a little self-light. See patinaAdapter for how the show's
// patina controls reach him.
//
// Presets for his signature reads (bad news through a grin, deadpan, smug, the failed frown, the
// verdict nod): YUE_PRESETS below.
//
// Plate frame (form.js): x = 0 on the plate axis, +x = the axe's left (+X), y = 0 at the lowest point
// of the cutting edge. World: mm, Y up, origin on the ground under the pole, face toward +Z.

import * as THREE from 'three'
import * as next from '../vendor/kit-next/index.js'
import { outline, holes as plateHoles, makeThickness, THICK, EYE, MASK_DX, EDGE, LASH, LASH_DX, smoothClosed } from '../vendor/artifacts/yachou-yue/form.js'
import { RECT, drawFace, BROW, MOUTH } from '../vendor/artifacts/yachou-yue/relief.js'
import { MOUTH_CUT, EAR_CUT_L, EAR_CUT_R, BROW_CUT_L } from '../vendor/artifacts/yachou-yue/traced.js'
import { bodyRig, mouthCavity, pinPatina, poseNode, pivot, resolvePose, FACE_CHANNELS, BODY_CHANNELS, clamp, DEG } from './rig.js'

// ---- stage scale and mount (world mm unless marked native)
export const STAGE_SCALE = 2.3
const S = STAGE_SCALE
export const TRUE_HEIGHT = 327 // the bronze, mm
const EYE_W = 770 // world eye line (DING's is 765)
const EDGE_Y = EYE_W - S * EYE.c[1] // world y of plate y = 0 (the lowest point of the edge)
const HAFT_N = 312 // haft axis, native plate mm (the tang top sits 15 mm inside it)
const HAFT = { r: 21, len: 380 } // native: scaled with the head
const HAFT_W = EDGE_Y + S * HAFT_N
const BASE = { w: 470, h: 140, d: 330 }
const POST = { r: 30, z: -118 } // the pole stands well behind the blade: ≈ 6 cm of daylight at rest
const BRACKET_X = 240 // world: the bracket's collars (native ±104: outside the tang ±68 and lashings ±79, inside the rings ±152)
const FRONT = THICK.body / 2 // plate front face (z, native), before relief

// ---- face anchors (plate mm)
const EYE_C = { L: [MASK_DX + EYE.c[0], EYE.c[1]], R: [MASK_DX - EYE.c[0], EYE.c[1]] }
const BALL = { r: 9.4, z: -3.0 } // sits in the 9.7 mm hole, front flush with the ring's inner lip
const JAW_SPLIT = 6.6 // the jaw halves meet down the middle of the centre lug
const JAW_PIVOT = [JAW_SPLIT, 96]
const NOSE_OUT = [[29.8, 164.2], [26, 162.2], [20.4, 160.6], [12, 159.4], [0, 159], [-10, 159.4], [-17.6, 161.4], [-22, 163.8],
  [-25.6, 168], [-25.2, 178], [-22.6, 185], [-23, 197], [-22, 209], [-19.4, 222], [-18.6, 230.6], [-14, 232.4], [-4, 230.4],
  [4.4, 228], [14, 230.4], [21, 231.6], [26, 230.6], [27.8, 227.6], [26.4, 223], [30.4, 214], [30.6, 205], [30.8, 196], [31, 186],
  [30.8, 178], [30.2, 170]]
const NOSE_PIVOT = [5.4, 166]

const CHANNELS = {
  ...FACE_CHANNELS,
  smile: { min: -1, max: 1, default: 0, doc: 'his grin: 0 = the bronze’s own grin (rest), +1 an unbearable beam, −1 the grin straining toward neutral and not getting there' },
  ...BODY_CHANNELS,
  chop: { min: 0, max: 1, default: 0, doc: 'the verdict, a judge’s gavel: the blade swings on its haft, edge travelling forward toward the lens (22°), while the whole standard dips forward from its foot (8°) — the blade never swings back toward the pole, and the face stays lit; a fill light lifts it too. Animate 0 → 1 → ~0.8 → 0 for down / bounce / back' },
  haftTwist: { min: -1, max: 1, default: 0, doc: 'the head yaws on its pole (about the pole’s own axis, bracket and all), ±35° (+ = toward +X)' },
  edgeGleam: { min: 0, max: 1, default: 0, doc: 'a glint travels the cutting edge, puppet-right tip (0) → puppet-left tip (1); 0 = none' },
  tassel: { min: -1, max: 1, default: 0, doc: 'the red tassel on the haft’s +X end sways (+ = toward +X), added to its automatic hang: it always hangs plumb whatever the lean / chop / twist, trails a little on a hop and overshoots on a chop' },
}

// The adapter's reference: the show drives the OLD kit's shared patina uniforms; the axe follows them as
// deltas from this old-kit preset, applied on top of the upstream 'yachou-yue' look.
export const PATINA_BASELINE = 'excavated-green'

/** The stage look (kit-next patina parameters) the adapter applies at the baseline: the upstream
 *  'yachou-yue' preset, lifted to a mid-value blue-green with bronze through on the raised work. */
export const STAGE_LOOK = {
  matte: 0.3, dulling: 0, recessDirt: 0.45, tops: 1, topsTone: 0.15, wear: 0.5, polish: 0.55, tarnish: 0.45,
  malachite: 0.75, carbonate: 0.4, turquoiseTone: 0.5, malachiteTone: 0.78, malachiteHue: 0.3, tint: '#8ab8a3', grain: 0.45,
  speckle: 0.02, earth: 0.1,
}

/**
 * His signature reads (partial poses over his channels; jaw stays with lip-sync). The grin is his rest:
 * `smile` 0 is already a grin, so "bad news" is mostly the eyes and brows doing polite regret over it.
 */
export const YUE_PRESETS = {
  'bad-news': { smile: 0.3, eyeWide: -0.15, browL: 0.3, browR: 0.3, browTilt: -0.35, gazeY: -0.1 },
  deadpan: { smile: 0, eyeWide: -0.35, blinkL: 0.3, blinkR: 0.3, browL: -0.1, browR: -0.1 },
  smug: { smile: 0.65, eyeWide: -0.45, blinkL: 0.25, blinkR: 0.25, browL: 0.45, browR: -0.1, haftTwist: 0.12 },
  'failed-frown': { smile: -1, browTilt: -0.55, browL: 0.15, browR: 0.15, eyeWide: 0.15 }, // the grin straining toward neutral
  verdict: { chop: 1, smile: 0.25, browTilt: 0.6, browL: -0.2, browR: -0.2, eyeWide: -0.2 }, // hold ~6 frames, bounce to 0.8, release
  threat: { edgeGleam: 0.5, smile: 0.5, browTilt: 0.7, eyeWide: -0.3, gazeX: 0 }, // animate edgeGleam 0 → 1 over ~0.6 s
}

export default {
  id: 'yue',
  name: 'Axe',
  channels: CHANNELS,

  async build(kit, { quality = 1, onProgress = async () => {} } = {}) {
    const t0 = performance.now()
    const q = Math.max(0.25, quality)

    // ------------------------------------------------------------ the face map (one, read by every piece)
    await onProgress(0.05, 'face')
    const panel = new next.ReliefPanel({ width: RECT.w, height: RECT.h, ppmm: 7.5 * Math.sqrt(q), seed: 1965 }) // finer than the artifact's 6: the face is seen at 2.3×
    drawFace(next, panel)
    await onProgress(0.35, 'baking')
    const relief = panel.bake()
    const T = makeThickness()
    const bronze = new next.PatinaMaterial({ relief })
    // stage legibility: the museum's near-black green skin is lifted a little (less matte dust, relief tops rubbed)
    bronze.userData.boost = { matte: -0.45, dulling: -0.2, wear: 0.22, recessDirt: -0.25 }
    const plateOpts = (extra) => ({
      thickness: T,
      front: { relief, rect: RECT },
      back: { relief: 'front', mirror: false },
      spacing: 14,
      reliefSpacing: q >= 1.5 ? 1.2 : q >= 1 ? 1.7 : 3.2,
      material: bronze,
      ...extra,
    })

    // ------------------------------------------------------------ cut lines
    const mouth = splitMouth()
    const brows = { L: smoothClosed(BROW[1].out, 5), R: smoothClosed(BROW[-1].out, 5) }
    const browSlit = { R: BROW_CUT_L, L: BROW_CUT_L.map(([x, y]) => [2 * MASK_DX - x, y]).reverse() }
    const nose = NOSE_OUT
    const mainHoles = []
    for (const s of [1, -1]) {
      mainHoles.push(circle([MASK_DX + s * EYE.c[0], EYE.c[1]], EYE.r, 48))
      mainHoles.push(rrect([LASH_DX + s * LASH.c[0], LASH.c[1]], LASH.w, LASH.h, LASH.r))
    }
    mainHoles.push(EAR_CUT_L, EAR_CUT_R, brows.L, brows.R, nose, mouth.hole)
    void plateHoles

    // ------------------------------------------------------------ rig
    // root → body rig → model → { base, stand (dips from its foot for the chop) → { pole, haftTwist (about the
    // pole's axis) → { bracket, chop (about the haft's axis) → head → blade (×STAGE_SCALE, plate frame) } } }
    await onProgress(0.45, 'casting')
    const rig = bodyRig('yue', { halfW: BASE.w / 2, halfD: BASE.d / 2, height: HAFT_W + 160 })
    const model = rig.model
    const mount = buildMount(kit)
    model.add(mount.base)
    const standP = pivot('stand', model, [0, BASE.h, POST.z])
    const standI = pivot('stand-inner', standP, [0, -BASE.h, -POST.z])
    standI.add(mount.pole)
    const twistP = pivot('haftTwist', standI, [0, 0, POST.z])
    const twistI = pivot('haftTwist-inner', twistP, [0, 0, -POST.z])
    twistI.add(mount.bracket)
    const chopP = pivot('chop', twistI, [0, HAFT_W, 0])
    const head = pivot('head', chopP, [0, -HAFT_W, 0])
    const blade = pivot('blade', head, [0, EDGE_Y, 0])
    blade.scale.setScalar(S)
    blade.userData.rest.s.setScalar(S)
    for (const g of [standI, twistI]) g.userData.rigid = false
    blade.add(mount.haft)

    const main = next.plate(plateOpts({
      outline: outline(), holes: mainHoles,
      refine: (x, y) => (T.edgeDistance(x, y) < THICK.bevel + 3 ? (q >= 1 ? 3 : 5) : 99),
    }))
    main.name = 'plate'
    blade.add(main)
    blade.userData.outline = outline() // for audits (tools / .work): the plate silhouette in the blade's native frame

    const piece = (name, out, at, holes = [], z = 0) => {
      const p = pivot(name, blade, [at[0], at[1], z])
      const m = next.plate(plateOpts({ outline: out, holes }))
      m.name = 'piece:' + name
      m.position.set(-at[0], -at[1], 0)
      p.add(m)
      return p
    }
    await onProgress(0.7, 'jaw, brows, nose')
    const jaw = {
      L: piece('jawL', mouth.jawL, JAW_PIVOT),
      R: piece('jawR', mouth.jawR, JAW_PIVOT),
    }
    const browP = {
      L: piece('browL', brows.L, centroid(brows.L), [browSlit.L]),
      R: piece('browR', brows.R, centroid(brows.R), [browSlit.R]),
    }
    const noseP = piece('nose', nose, NOSE_PIVOT)

    // backings: dark bronze behind each opening a piece can uncover (hidden while the piece is home)
    const backMat = new THREE.MeshStandardMaterial({ color: '#2a1d13', roughness: 0.75, metalness: 0.35, emissive: '#ff8a3a', emissiveIntensity: 0 })
    const backing = (pts, z = -FRONT - 3) => {
      const m = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)))), backMat)
      m.position.z = z
      m.visible = false
      m.receiveShadow = true
      blade.add(m)
      return m
    }
    // the mouth: a shaded cavity (rig.js aperture shader: depth, parallax, glow) behind the jaw opening
    const mb = bboxRect(mouth.hole, 2)
    const cavity = mouthCavity({ maxW: (mb[1][0] - mb[0][0]) / 2, maxH: (mb[2][1] - mb[0][1]) / 2, depth: 40, rim: 3, gain: 2.6, glowColor: '#ff9440', glowGain: 2.6 })
    cavity.mesh.position.z = -FRONT - 5
    blade.add(cavity.mesh)
    const mouthBox = { cx: (mb[0][0] + mb[1][0]) / 2, top: mb[2][1], bottom: mb[0][1], halfW: (mb[1][0] - mb[0][0]) / 2 }
    const backs = { browL: backing(grow(brows.L, 2)), browR: backing(grow(brows.R, 2)), nose: backing(grow(nose, 2)) }

    // teeth worn bright: thin bronze caps over the tooth surfaces (the gum block above the channel, the recess
    // floor below it), cut to the teeth by an alpha mask; the lower caps ride the jaw halves
    const toothMat = new THREE.MeshStandardMaterial({ color: '#dcbd82', metalness: 1, roughness: 0.32, envMapIntensity: 1.25, emissive: '#3a2a12', emissiveIntensity: 0.35 })
    const teeth = toothCaps(mouth, toothMat)
    blade.add(teeth.upper)
    for (const nm of ['L', 'R']) {
      const c = teeth.lower[nm]
      c.position.x -= JAW_PIVOT[0]
      c.position.y -= JAW_PIVOT[1]
      jaw[nm].add(c)
    }
    // a clean bright line along the cutting edge
    const edgeLine = edgeTube()
    blade.add(edgeLine)

    // ------------------------------------------------------------ eyes
    // eyeballs: rubbed, polished bronze (plain metal, not patina: they must read against the ring at any age), a little self-light
    const ballMat = new THREE.MeshStandardMaterial({ color: '#c8a46a', metalness: 1, roughness: 0.3, envMapIntensity: 1.3, emissive: '#7a4a14', emissiveIntensity: 0.35 })
    const lidMat = new next.PatinaMaterial()
    const pupilMat = new THREE.MeshStandardMaterial({ color: '#060403', roughness: 0.25, metalness: 0, envMapIntensity: 1 })
    const eyes = {}
    for (const nm of ['L', 'R']) eyes[nm] = buildBall(blade, nm, EYE_C[nm], { ballMat, lidMat, pupilMat })

    // ------------------------------------------------------------ edge gleam, glow, chop fill
    const gleam = makeGleam()
    blade.add(gleam.sprite)
    const glowLight = new THREE.PointLight('#ff9a48', 0, 600 * S, 0)
    glowLight.position.set(4 * S, EDGE_Y + 125 * S, 45 * S)
    head.add(glowLight)
    // the chop's fill: a warm key-coloured lift in front of and above the face, tied to the nod
    const chopFill = new THREE.PointLight('#ffe2c0', 0, 2600, 0)
    chopFill.position.set(-180, EYE_W + 420, 900)
    model.add(chopFill)

    // ------------------------------------------------------------ pose
    const _q = new THREE.Quaternion()
    const _e = new THREE.Euler()
    const _d = new THREE.Vector3(), _qz = new THREE.Quaternion(), _Z = new THREE.Vector3(0, 0, 1)
    const TASSEL_IN = -5 * DEG
    function setPose(pose = {}) {
      const v = resolvePose(CHANNELS, pose)
      rig.set(v)
      // the verdict: the head nods (kept ≤ 13° so the face stays in the key) while the standard dips from its foot
      const c = v.chop
      poseNode(standP, { r: [c * 8 * DEG, 0, 0] })
      poseNode(chopP, { r: [-c * 22 * DEG, 0, 0] })
      chopFill.intensity = 1.6 * c
      poseNode(twistP, { r: [0, v.haftTwist * 35 * DEG, 0] })
      setFace(v)
      gleam.set(v.edgeGleam)
      glowLight.intensity = 1.4 * S * v.glow
      backMat.emissiveIntensity = 0.8 * v.glow
      // tassel: hangs plumb whatever tilts its parents (pure: from this pose's own rotations), trails on a hop,
      // overshoots a little on a chop, plus the animator's sway
      _q.identity()
      for (let o = mount.tassel.parent; o && o !== rig.root; o = o.parent) _q.premultiply(o.quaternion)
      const sway = _e.set((v.tassel * 6 + 10 * c + 4 * v.leanZ) * DEG, 0, (v.tassel * 26 - 4 * v.leanX + 14 * v.lift) * DEG)
      mount.tassel.quaternion.copy(_q.invert()).multiply(new THREE.Quaternion().setFromEuler(sway))
      // never swing in toward the blade (it hangs just outside the blade's side): clamp the inward (−x) angle
      _d.set(0, -1, 0).applyQuaternion(mount.tassel.quaternion)
      const a = Math.atan2(_d.x, -_d.y)
      if (a < TASSEL_IN) mount.tassel.quaternion.premultiply(_qz.setFromAxisAngle(_Z, TASSEL_IN - a))
    }

    function setFace(v) {
      const j = v.jaw, w = v.mouthWide, sm = v.smile
      // jaw halves: drop with jaw; the grin rotates their outer ends up (+) or strains them down (−); wide / pucker slide them
      const drop = 24 * j * (w < 0 ? 1 + 0.2 * -w : 1)
      const slide = w >= 0 ? 4 * w : 5 * w
      const ang = sm >= 0 ? 14 * sm : 8 * sm
      const moved = j > 0.002 || Math.abs(sm) > 0.01 || Math.abs(w) > 0.01
      for (const [nm, sx] of [['L', 1], ['R', -1]]) {
        poseNode(jaw[nm], {
          t: [sx * slide + sx * 1.2 * j, -drop + 3 * Math.max(0, sm) - 1.5 * Math.max(0, -sm), moved ? (nm === 'L' ? 0.25 : 0.5) : 0],
          r: [0, 0, sx * (ang + 2.5 * j) * DEG],
        })
      }
      cavity.set({ ...mouthBox, radius: 10, glow: v.glow, z: -FRONT - 5 })
      cavity.mesh.visible = moved
      // brows: raise / lower, tilt about their middle (angry = inner ends down); a lowered brow also tips in
      for (const [nm, sx] of [['L', 1], ['R', -1]]) {
        const b = v['brow' + nm], t = v.browTilt
        const tx = -sx * 2.5 * Math.max(0, t), ty = 9 * b - 2 * Math.max(0, t) - 1.5 * v.snout
        const rz = sx * (t * 14 + 9 * Math.max(0, -b) - 3 * Math.max(0, b))
        poseNode(browP[nm], { t: [tx, ty, Math.abs(ty) + Math.abs(rz) > 0.01 ? 0.4 : 0], r: [0, 0, rz * DEG] })
        backs['brow' + nm].visible = Math.abs(ty) + Math.abs(rz) + Math.abs(tx) > 0.01
        // eyes: blink, squint (eyeWide −), a lowered brow half-closes its eye; the strained grin raises the lower lids
        const squint = Math.max(0, -v.eyeWide)
        const lid = Math.max(v['blink' + nm], 0.42 * squint + 0.12 * Math.max(0, t) + 0.25 * Math.max(0, -b))
        const low = 0.28 * squint + 0.22 * Math.max(0, sm) + 0.3 * Math.max(0, -sm)
        eyes[nm].set({ lid, low, gx: v.gazeX, gy: v.gazeY, wide: v.eyeWide })
      }
      // nose: scrunch up, flare wider
      const s = v.snout
      poseNode(noseP, { t: [0, 2.6 * s, s > 0.01 ? 0.4 : 0], s: [1 + 0.07 * s, 1 - 0.05 * s, 1] })
      backs.nose.visible = s > 0.01
    }
    setPose({})

    // ------------------------------------------------------------ finish: shadows, patina pinning + adapter
    await onProgress(0.92, 'patina')
    rig.root.traverse((o) => {
      if (o.isMesh && (o.material?.isPatinaMaterial || o.userData.shadow)) o.castShadow = o.receiveShadow = true
    })
    const pin = pinPatina(next, rig.root)
    const adapter = patinaAdapter(kit)
    rig.root.traverse((o) => {
      if (!o.isMesh || !o.material?.isPatinaMaterial) return
      const prev = o.onBeforeRender
      o.onBeforeRender = function (...a) {
        adapter.sync()
        prev.apply(this, a)
      }
    })
    adapter.sync()
    const materials = [...new Set(pin.materials)]

    rig.root.updateMatrixWorld(true)
    const box = new THREE.Box3().setFromObject(rig.root)
    const size = box.getSize(new THREE.Vector3())
    const pw = (x, y, z = FRONT + 6) => blade.localToWorld(new THREE.Vector3(x, y, z)).toArray().map((n) => Math.round(n * 10) / 10)
    const info = {
      height: Math.round(size.y), width: Math.round(size.x), depth: Math.round(size.z),
      face: { center: pw(MASK_DX, 170), width: Math.round(250 * S), height: Math.round(156 * S) },
      eyeLine: pw(0, EYE.c[1])[1],
      mouth: pw(4, 118),
      top: [0, Math.round(box.max.y), 0],
      blade: { height: Math.round(327 * S), width: Math.round(345 * S), center: pw(0, 163.5, FRONT) },
      trueHeight: TRUE_HEIGHT, // the real bronze blade (mm); on stage it is STAGE_SCALE × that
      stageScale: S,
      buildMs: Math.round(performance.now() - t0),
    }
    await onProgress(1, 'done')
    return {
      id: 'yue',
      object: rig.root,
      info,
      channels: CHANNELS,
      setPose,
      materials,
      presets: YUE_PRESETS,
      patina: adapter, // { baseline, sync(), setBaseline(name | values) } — see the adapter below
      dispose() {
        rig.root.traverse((o) => {
          if (o.geometry) o.geometry.dispose()
          if (o.material) { o.material.map?.dispose(); o.material.dispose() }
        })
        relief.dispose?.()
      },
    }
  },
}

// ===================================================================== patina adapter
/**
 * The axe's PatinaMaterials are kit-next's: their shared uniforms (next.patina) are NOT the ones the
 * show drives (src/kit's `patina`, via setPatina / PatinaTrack). Before each axe mesh draws, sync()
 * copies the show's current OLD-kit values onto the NEW uniforms as deltas from an old-kit baseline
 * preset, on top of the upstream 'yachou-yue' look:  new[k] = yachou[k] + (old[k] − baseline[k]).
 * So when the show keeps the axe at the baseline he shows his own museum patina; aging / restyling
 * (age, malachite, wear, tops, matte …) moves him the same way it moves DING and YI. Parameters the
 * old kit does not have keep their 'yachou-yue' values; colours follow only if the show changes them
 * from the baseline. The render mode (beauty / clay / mask) is copied.
 */
function patinaAdapter(kit) {
  const OLD = kit.patina, NEW = next.patina
  const oldDefaults = (name) => {
    const o = {}
    for (const [k, d] of Object.entries(kit.PATINA_PARAMS)) o[k] = d.default
    return { ...o, ...(typeof name === 'string' ? kit.PATINA_PRESETS[name] : name) }
  }
  const nextLook = {}
  for (const [k, d] of Object.entries(next.PATINA_PARAMS)) nextLook[k] = d.default
  Object.assign(nextLook, next.PATINA_PRESETS['yachou-yue'], STAGE_LOOK)
  const shared = Object.keys(kit.PATINA_PARAMS).filter((k) => k in next.PATINA_PARAMS)
  let base = oldDefaults(PATINA_BASELINE)
  const col = new THREE.Color()
  const A = {
    baseline: PATINA_BASELINE,
    look: nextLook, // the stage look at the baseline (mutable: tools may retune it live)
    setBaseline(name) { base = oldDefaults(name); A.baseline = name },
    sync() {
      for (const k of shared) {
        const d = next.PATINA_PARAMS[k]
        const o = OLD[k].value
        if (d.type === 'color') {
          if (o.getHexString() !== col.set(base[k]).getHexString()) NEW[k].value.copy(o)
          else NEW[k].value.set(nextLook[k])
        } else NEW[k].value = clamp(nextLook[k] + (o - base[k]), d.min, d.max)
      }
      NEW.mode.value = OLD.mode.value
    },
  }
  // initialise the new-kit-only parameters to the axe's own look
  for (const [k, d] of Object.entries(next.PATINA_PARAMS)) {
    if (d.type === 'color') NEW[k].value.set(nextLook[k])
    else NEW[k].value = nextLook[k]
  }
  return A
}

// ===================================================================== mouth split
/**
 * The mouth cut is one opening: a channel along the smile crossed by square lugs (the gaps between the
 * teeth). It is split along the channel's centre line: the main plate keeps the upper teeth, and its
 * opening becomes (upper side of the cut) + (the lower lip's outer edge), which the jaw piece fills —
 * lower teeth and lower lip — split again down the centre lug into two halves.
 */
function splitMouth() {
  const yc = (x) => (x < -44 ? 118.4 : lerpTable([[-44, 117.8], [-20, 114.4], [0, 113.6], [20, 113.2], [40, 114.2], [48, 116], [70, 116]], x))
  const P = MOUTH_CUT
  const n = P.length
  const sgn = P.map(([x, y]) => (y - yc(x) >= 0 ? 1 : -1))
  const cross = []
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n
    if (sgn[i] !== sgn[j]) {
      // bisect the edge for the crossing point
      let a = 0, b = 1
      const at = (t) => [P[i][0] + (P[j][0] - P[i][0]) * t, P[i][1] + (P[j][1] - P[i][1]) * t]
      for (let k = 0; k < 30; k++) { const m = (a + b) / 2; const q = at(m); if (Math.sign(q[1] - yc(q[0]) || 1) === sgn[i]) a = m; else b = m }
      cross.push({ i, j, p: at((a + b) / 2), up: sgn[j] > 0 })
    }
  }
  if (cross.length !== 2) throw new Error(`yue: mouth centre line crosses the cut ${cross.length}×`)
  const chain = (c0, c1) => { // from crossing c0 along the polygon to crossing c1
    const out = [c0.p]
    for (let k = c0.j; ; k = (k + 1) % n) { out.push(P[k]); if (k === c1.i) break }
    out.push(c1.p)
    return out
  }
  const [c0, c1] = cross
  const upper = c0.up ? chain(c0, c1) : chain(c1, c0) // runs over the top
  const lower = c0.up ? chain(c1, c0) : chain(c0, c1) // runs along the bottom
  // orient both left → right
  const lr = (ch) => (ch[0][0] < ch[ch.length - 1][0] ? ch : ch.slice().reverse())
  const U = lr(upper), L = lr(lower)
  // the lower lip's outer edge (the mouth frame outline) below the centre line, right → left
  const out = smoothClosed(MOUTH.out, 3)
  // order the lower part of the frame outline from its right end, around the bottom, to its left end
  const idx = out.map((p, i) => i).filter((i) => out[i][1] < yc(out[i][0]) - 0.01)
  // the frame outline is a closed loop; find the run of consecutive 'below' indices
  const isB = new Set(idx)
  let start = idx.find((i) => !isB.has((i - 1 + out.length) % out.length))
  const run = []
  for (let k = start; isB.has(k); k = (k + 1) % out.length) run.push(out[k])
  const Ofr = run[0][0] > run[run.length - 1][0] ? run : run.slice().reverse() // right → left
  const xr = Ofr[0][0], xl = Ofr[Ofr.length - 1][0]
  const R = [xr, yc(xr)], Lp = [xl, yc(xl)]
  // jaw region: left crossing → along the cut's lower side → right crossing → out to the frame → around the lip → back
  const jawRegion = [...L, [R[0], yc(R[0])], ...Ofr, Lp]
  // the main plate's opening: the cut's upper side, out to the frame, around the lip, back
  const hole = [...U, [R[0], yc(R[0])], ...Ofr, Lp]
  return { hole: dedupe(hole), jawL: dedupe(clipX(jawRegion, JAW_SPLIT, +1)), jawR: dedupe(clipX(jawRegion, JAW_SPLIT, -1)), centre: yc }
}

/** Sutherland–Hodgman against the half-plane s·(x − x0) ≥ 0. */
function clipX(poly, x0, s) {
  const inside = (p) => s * (p[0] - x0) >= 0
  const out = []
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length]
    const ia = inside(a), ib = inside(b)
    if (ia) out.push(a)
    if (ia !== ib) {
      const t = (x0 - a[0]) / (b[0] - a[0])
      out.push([x0, a[1] + (b[1] - a[1]) * t])
    }
  }
  return out
}

function lerpTable(tab, x) {
  if (x <= tab[0][0]) return tab[0][1]
  for (let i = 1; i < tab.length; i++) if (x <= tab[i][0]) { const [x0, y0] = tab[i - 1], [x1, y1] = tab[i]; return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0) }
  return tab[tab.length - 1][1]
}

// ===================================================================== eyes
/** an eyeball behind the ring hole: bright bronze sphere + dark pupil, rotating for gaze; two lid shells */
function buildBall(blade, nm, c, { ballMat, lidMat, pupilMat }) {
  const node = pivot('eye' + nm, blade, [c[0], c[1], BALL.z])
  const look = pivot('look' + nm, node)
  const ball = new THREE.Mesh(new THREE.SphereGeometry(BALL.r, 40, 24), ballMat)
  ball.name = 'eyeball' + nm
  look.add(ball)
  const pupil = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 12), pupilMat)
  pupil.scale.set(4.1, 4.1, 1.3)
  pupil.position.z = BALL.r - 0.35
  pupil.name = 'pupil' + nm
  look.add(pupil)
  const half = new THREE.SphereGeometry(1, 40, 14, 0, Math.PI * 2, 0, Math.PI / 2)
  const lash = new THREE.TorusGeometry(1, 0.05, 6, 48)
  lash.rotateX(Math.PI / 2)
  const mk = (tag, r) => {
    const g = pivot('lid' + tag + nm, node)
    const m = new THREE.Mesh(half, lidMat)
    m.scale.setScalar(r)
    const l = new THREE.Mesh(lash, pupilMat)
    l.scale.setScalar(r)
    g.add(m, l)
    g.visible = false
    return g
  }
  const upper = mk('U', BALL.r + 0.3), lower = mk('D', BALL.r + 0.2)
  return {
    set({ lid, low, gx, gy, wide }) {
      // bugged: the ball pushes out through the ring and the pupil shrinks; squint is done by the lids
      poseNode(node, { t: [0, 0, 2.6 * Math.max(0, wide)] })
      poseNode(look, { r: [-gy * 26 * DEG, gx * 30 * DEG, 0], order: 'YXZ' })
      const ps = 1 - 0.3 * Math.max(0, wide) + 0.12 * Math.max(0, -wide)
      pupil.scale.set(4.1 * ps, 4.1 * ps, 1.3)
      const L = clamp(lid, 0, 1), B = clamp(low, 0, 1)
      upper.visible = L > 0.002
      upper.rotation.x = (-90 + 180 * L) * DEG
      lower.visible = B > 0.002
      lower.rotation.x = (-90 - 180 * B) * DEG
      pupil.visible = L + B < 1
    },
  }
}

// ===================================================================== mount
/** base + pole in world mm (stage size); haft, lashings and tassel in the blade's native plate frame (scaled with it) */
function buildMount(kit) {
  void kit
  const stone = new THREE.MeshStandardMaterial({ color: '#5a554c', roughness: 0.9, metalness: 0 })
  const lacquer = new THREE.MeshStandardMaterial({ color: '#1c100b', roughness: 0.36, metalness: 0, envMapIntensity: 0.7 })
  const cinnabar = new THREE.MeshStandardMaterial({ color: '#8a1e14', roughness: 0.55, metalness: 0 })
  const fitting = new THREE.MeshStandardMaterial({ color: '#7a6236', roughness: 0.34, metalness: 0.9 })
  const silk = new THREE.MeshStandardMaterial({ color: '#a8231a', roughness: 0.85, metalness: 0, side: THREE.DoubleSide })
  const mark = (m) => { m.userData.shadow = true; return m }

  // stone block with a bevelled cap and a bronze socket for the pole
  const base = new THREE.Group()
  base.name = 'base'
  const block = mark(new THREE.Mesh(new THREE.BoxGeometry(BASE.w, BASE.h - 22, BASE.d), stone))
  block.position.y = (BASE.h - 22) / 2
  const cap = mark(new THREE.Mesh(new THREE.BoxGeometry(BASE.w - 36, 22, BASE.d - 36), stone))
  cap.position.y = BASE.h - 11
  const socket = mark(new THREE.Mesh(new THREE.CylinderGeometry(POST.r + 10, POST.r + 16, 60, 32), fitting))
  socket.position.set(0, BASE.h + 30, POST.z)
  base.add(block, cap, socket)

  // the pole: lacquered, cinnabar bands, a bronze finial above the haft
  const pole = new THREE.Group()
  pole.name = 'pole'
  const top = HAFT_W + 70
  const shaft = mark(new THREE.Mesh(new THREE.CylinderGeometry(POST.r, POST.r, top - BASE.h, 28), lacquer))
  shaft.position.set(0, (top + BASE.h) / 2, POST.z)
  pole.add(shaft)
  for (const y of [BASE.h + 110, EDGE_Y - 70]) {
    const band = mark(new THREE.Mesh(new THREE.CylinderGeometry(POST.r + 1.5, POST.r + 1.5, 26, 28), cinnabar))
    band.position.set(0, y, POST.z)
    pole.add(band)
  }
  const ferrule = mark(new THREE.Mesh(new THREE.CylinderGeometry(POST.r + 6, POST.r + 6, 40, 28), fitting))
  ferrule.position.set(0, top - 12, POST.z)
  const finial = mark(new THREE.Mesh(new THREE.ConeGeometry(POST.r + 8, 110, 28), fitting))
  finial.position.set(0, top + 55, POST.z)
  pole.add(ferrule, finial)

  // the haft (native, blade frame): lacquered, bronze end caps, red cord lashings through the two slots
  const haft = new THREE.Group()
  haft.name = 'haft'
  const bar = mark(new THREE.Mesh(new THREE.CylinderGeometry(HAFT.r, HAFT.r, HAFT.len, 32), lacquer))
  bar.rotation.z = Math.PI / 2
  bar.position.set(0, HAFT_N, 0)
  haft.add(bar)
  for (const sd of [1, -1]) {
    const end = mark(new THREE.Mesh(new THREE.CylinderGeometry(HAFT.r + 2.5, HAFT.r + 2.5, 20, 32), fitting))
    end.rotation.z = Math.PI / 2
    end.position.set((sd * HAFT.len) / 2, HAFT_N, 0)
    haft.add(end)
    const yS = LASH.c[1], yT = HAFT_N + HAFT.r + 2
    const loop = mark(new THREE.Mesh(new THREE.TorusGeometry(1, 0.08, 8, 40), cinnabar))
    loop.rotation.y = Math.PI / 2
    loop.scale.set(1, (yT - yS) / 2, HAFT.r + 3)
    loop.position.set(LASH_DX + sd * LASH.c[0], (yS + yT) / 2, 0)
    haft.add(loop)
  }
  // the bracket (world mm, turns with haftTwist, not with the chop): a crossbar on the pole top and two arms
  // forward to bronze collars the haft turns in — outboard of the tang and the lashings, inboard of the tether rings
  const bracket = new THREE.Group()
  bracket.name = 'bracket'
  const ax = BRACKET_X, hr = HAFT.r * S
  const cross = mark(new THREE.Mesh(new THREE.BoxGeometry(2 * ax + 44, 40, 44), fitting))
  cross.position.set(0, HAFT_W, POST.z)
  bracket.add(cross)
  for (const sd of [1, -1]) {
    const len = -POST.z - hr + 6
    const arm = mark(new THREE.Mesh(new THREE.BoxGeometry(34, 36, len), fitting))
    arm.position.set(sd * ax, HAFT_W, POST.z + len / 2)
    const collar = mark(new THREE.Mesh(new THREE.CylinderGeometry(hr + 9, hr + 9, 40, 32), fitting))
    collar.rotation.z = Math.PI / 2
    collar.position.set(sd * ax, HAFT_W, 0)
    bracket.add(arm, collar)
  }

  // tassel: cord, knot, silk skirt — hangs from the +X end cap (its hang is set per pose: plumb + sway)
  const tassel = new THREE.Group()
  tassel.name = 'tassel'
  tassel.position.set(HAFT.len / 2 + 6, HAFT_N - HAFT.r - 2, 0) // under the end cap, clear of the blade and the haftL ring
  haft.add(tassel)
  const cord = mark(new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 56, 10), silk))
  cord.position.y = -28
  const knot = mark(new THREE.Mesh(new THREE.SphereGeometry(9, 18, 12), silk))
  knot.position.y = -60
  const skirt = mark(new THREE.Mesh(new THREE.CylinderGeometry(7, 17, 110, 24, 1, true), silk))
  skirt.position.y = -122
  tassel.add(cord, knot, skirt)

  return { base, pole, haft, tassel, bracket }
}

/** Bright bronze caps over the teeth: alpha-masked quads, upper over the gum block, lower (two halves) over the recess floor. */
function toothCaps(mouth, mat) {
  const k = 12 // px / mm
  const yc = mouth.centre
  const bb = bboxRect(mouth.hole, 3)
  const x0 = bb[0][0], y0 = bb[0][1], x1 = bb[1][0], y1 = Math.max(bb[2][1], 152)
  const W = Math.ceil((x1 - x0) * k), H = Math.ceil((y1 - y0) * k)
  const path = (g, P) => { g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo((x - x0) * k, (y1 - y) * k) : g.moveTo((x - x0) * k, (y1 - y) * k))); g.closePath() }
  const mask = (fill, inset, side, half, band = 99) => {
    const c = document.createElement('canvas')
    c.width = W
    c.height = H
    const g = c.getContext('2d')
    g.fillStyle = '#fff'
    path(g, fill)
    g.fill()
    g.globalCompositeOperation = 'destination-out'
    g.lineWidth = 2 * inset * k
    g.lineJoin = 'round'
    path(g, fill)
    g.stroke()
    g.lineWidth = 0.5 * k
    path(g, MOUTH_CUT)
    g.fill()
    g.stroke()
    // keep one side of the channel's centre line (and, for the jaw, one half)
    g.beginPath()
    for (let px = 0; px <= W; px += 4) {
      const x = x0 + px / k
      const y = (y1 - yc(x)) * k
      if (px === 0) g.moveTo(px, y)
      else g.lineTo(px, y)
    }
    // side > 0 keeps what lies below the line (erase above it); side < 0 keeps what lies above
    if (side > 0) { g.lineTo(W, 0); g.lineTo(0, 0) } else { g.lineTo(W, H); g.lineTo(0, H) }
    g.closePath()
    g.fill()
    // only a tooth-high band beside the channel
    g.beginPath()
    for (let px = 0; px <= W; px += 4) {
      const x = x0 + px / k
      const y = (y1 - (yc(x) - side * band)) * k
      if (px === 0) g.moveTo(px, y)
      else g.lineTo(px, y)
    }
    if (side > 0) { g.lineTo(W, H); g.lineTo(0, H) } else { g.lineTo(W, 0); g.lineTo(0, 0) }
    g.closePath()
    g.fill()
    if (half) {
      const xs = (JAW_SPLIT - x0) * k
      if (half > 0) g.fillRect(0, 0, xs, H)
      else g.fillRect(xs, 0, W - xs, H)
    }
    const t = new THREE.CanvasTexture(c)
    t.anisotropy = 4
    return t
  }
  const quad = (tex, z) => {
    const m = mat.clone()
    m.alphaMap = tex
    m.alphaTest = 0.5
    const q = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, y1 - y0), m)
    q.position.set((x0 + x1) / 2, (y0 + y1) / 2, z)
    q.name = 'teeth'
    q.castShadow = false
    q.receiveShadow = true
    return q
  }
  const recess = smoothClosed(MOUTH.recess, 3)
  return {
    upper: quad(mask(recess, 2.2, -1, 0, 12), FRONT + 0.95), // the upper teeth are recess floor between the channel and the gum block (which hides the rest)
    lower: { L: quad(mask(recess, 2.2, 1, 1), FRONT + 0.95), R: quad(mask(recess, 2.2, 1, -1), FRONT + 0.95) },
  }
}

/** a bright, clean line along the cutting edge (native frame) */
function edgeTube() {
  const path = EDGE.slice().reverse().map(([x, y]) => [-x, y]).concat(EDGE.slice(1))
  const curve = new THREE.CatmullRomCurve3(path.map(([x, y]) => new THREE.Vector3(x, y + 0.55, 0)))
  const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 160, 0.75, 6, false), new THREE.MeshStandardMaterial({ color: '#f0dcae', metalness: 1, roughness: 0.18, envMapIntensity: 1.6, emissive: '#5a4422', emissiveIntensity: 0.4 }))
  m.name = 'edge-line'
  m.castShadow = false
  return m
}

// ===================================================================== edge gleam
function makeGleam() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  grd.addColorStop(0, 'rgba(255,250,235,1)')
  grd.addColorStop(0.12, 'rgba(255,236,190,0.85)')
  grd.addColorStop(0.4, 'rgba(255,200,120,0.18)')
  grd.addColorStop(1, 'rgba(255,190,110,0)')
  g.fillStyle = grd
  g.fillRect(0, 0, 128, 128)
  g.globalCompositeOperation = 'lighter'
  for (const [w, h] of [[128, 5], [5, 128]]) {
    const l = g.createLinearGradient(64 - w / 2, 64 - h / 2, 64 + w / 2, 64 + h / 2)
    l.addColorStop(0, 'rgba(255,240,210,0)'); l.addColorStop(0.5, 'rgba(255,245,225,0.9)'); l.addColorStop(1, 'rgba(255,240,210,0)')
    g.fillStyle = l
    g.fillRect(64 - w / 2, 64 - h / 2, w, h)
  }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  const mat = new THREE.SpriteMaterial({ map: tex, color: new THREE.Color(1.6, 1.5, 1.3), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })
  const sprite = new THREE.Sprite(mat)
  sprite.name = 'edge-gleam'
  sprite.visible = false
  // the cutting edge, puppet-right tip → puppet-left tip (plate x −172.5 … +172.5)
  const path = EDGE.slice().reverse().map(([x, y]) => [-x, y]).concat(EDGE.slice(1))
  const cum = [0]
  for (let i = 1; i < path.length; i++) cum.push(cum[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]))
  const L = cum[cum.length - 1]
  return {
    sprite,
    set(t) {
      sprite.visible = t > 0.001 && t < 0.999
      if (!sprite.visible) return
      const s = t * L
      let i = 1
      while (i < cum.length - 1 && cum[i] < s) i++
      const f = (s - cum[i - 1]) / (cum[i] - cum[i - 1] || 1)
      const x = path[i - 1][0] + (path[i][0] - path[i - 1][0]) * f
      const y = path[i - 1][1] + (path[i][1] - path[i - 1][1]) * f
      sprite.position.set(x, y + 1.2, 2)
      const k = Math.sin(Math.PI * t)
      sprite.scale.setScalar(40 + 90 * k)
      mat.opacity = Math.min(1, 1.6 * k)
      sprite.material.rotation = t * 2.4
    },
  }
}

// ===================================================================== geometry helpers
function circle(c, r, n = 32) {
  const out = []
  for (let i = 0; i < n; i++) { const a = (2 * Math.PI * i) / n; out.push([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]) }
  return out
}
function rrect(c, w, h, r, seg = 5) {
  r = Math.min(r, w / 2, h / 2)
  const out = []
  for (const [cx, cy, a0] of [[w / 2 - r, -h / 2 + r, -90], [w / 2 - r, h / 2 - r, 0], [-w / 2 + r, h / 2 - r, 90], [-w / 2 + r, -h / 2 + r, 180]]) {
    for (let i = 0; i <= seg; i++) { const a = ((a0 + (90 * i) / seg) * Math.PI) / 180; out.push([c[0] + cx + r * Math.cos(a), c[1] + cy + r * Math.sin(a)]) }
  }
  return dedupe(out)
}
function bboxRect(P, m) {
  const xs = P.map((p) => p[0]), ys = P.map((p) => p[1])
  const x0 = Math.min(...xs) - m, x1 = Math.max(...xs) + m, y0 = Math.min(...ys) - m, y1 = Math.max(...ys) + m
  return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]
}
function centroid(P) {
  let x = 0, y = 0
  for (const p of P) { x += p[0]; y += p[1] }
  return [x / P.length, y / P.length]
}
/** push a polygon's vertices out from its centroid by d mm (backings overlap the cut walls a little) */
function grow(P, d) {
  const [cx, cy] = centroid(P)
  return P.map(([x, y]) => { const l = Math.hypot(x - cx, y - cy) || 1; return [x + ((x - cx) / l) * d, y + ((y - cy) / l) * d] })
}
function dedupe(pts) {
  const out = []
  for (const p of pts) { const q = out[out.length - 1]; if (!q || Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-3) out.push(p) }
  while (out.length > 2 && Math.hypot(out[0][0] - out[out.length - 1][0], out[0][1] - out[out.length - 1][1]) < 1e-3) out.pop()
  return out
}
