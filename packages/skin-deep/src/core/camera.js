// src/core/camera.js — WP1. Main + magnifier cameras, OrbitControls (§5.7), dynamic near/far per camera,
// keep-outside, presets (§1.3), flyTo, the clock-driven camera of §5.10 rule 4, tap / double-tap (§5.19)
// and `view:changed` (§5.11).
// World frame §1.5: z is up (out of the skin), 1 unit = 1 mm.

import { PerspectiveCamera, Vector3, Quaternion, TOUCH, MOUSE } from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { PRESETS, EVENTS } from './contract.js'
import { rayBox } from './pick.js'
import { visibleRect } from '../ui/viewrect.js'

export { PRESETS }

const FOV_DEG = 35 // §5.7
const TAN_HALF = Math.tan(((FOV_DEG / 2) * Math.PI) / 180)
/** visible height at distance d (§5.6): H = 2 d tan(17.5 deg) */
export const hOfD = (d) => 2 * d * TAN_HALF
export const dOfH = (H) => H / (2 * TAN_HALF)

const DEFAULT_TARGET = Object.freeze([0, 0, -2.5]) // §1.5 default view
const DEFAULT_DIR = Object.freeze(new Vector3(-0.62, -0.55, 0.56).normalize().toArray())
const FLIGHT_MS = 900 // §5.7
const USER_HOLD_MS = 5000 // §5.10 rule 4
const MIN_D = 0.02 // §5.7 OrbitControls min / max distance
const MAX_D = 60
const CURSOR = [0, 0, -1.5]
const MAX_TARGET_RADIUS = 9
const TAP_MS = 250 // §5.19
const TAP_PX = 8
const DTAP_MS = 300
const DTAP_PX = 12

/** Named direction shorthands usable as `view.dir` in keyframes (§4.0 "face-on", "side view", "top-down oblique"). */
const DIR_WORDS = {
  default: DEFAULT_DIR,
  top: [0, 0, 1],
  'top-down': [0, 0, 1],
  'top-down oblique': new Vector3(-0.3, -0.35, 0.89).normalize().toArray(),
  oblique: DEFAULT_DIR,
}

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const v3 = (a) => new Vector3(a[0], a[1], a[2])

function slerpDir(a, b, t, out) {
  const dot = Math.min(1, Math.max(-1, a.dot(b)))
  if (dot > 0.9995) return out.copy(a).lerp(b, t).normalize()
  if (dot < -0.9995) {
    // antiparallel: rotate about any perpendicular axis
    const axis = Math.abs(a.z) < 0.9 ? new Vector3(0, 0, 1).cross(a).normalize() : new Vector3(1, 0, 0).cross(a).normalize()
    return out.copy(a).applyQuaternion(new Quaternion().setFromAxisAngle(axis, Math.PI * t))
  }
  const th = Math.acos(dot)
  const s = Math.sin(th)
  return out.copy(a).multiplyScalar(Math.sin((1 - t) * th) / s).addScaledVector(b, Math.sin(t * th) / s).normalize()
}

/** pose = { target: Vector3, dir: Vector3 (unit, target -> camera), d } */
function lerpPose(a, b, t, out) {
  out.target.copy(a.target).lerp(b.target, t)
  slerpDir(a.dir, b.dir, t, out.dir)
  out.d = Math.exp(Math.log(a.d) + (Math.log(b.d) - Math.log(a.d)) * t)
  return out
}
// A straight pan between microscope fields can cross hundreds of screen
// widths. Follow a geodesic in (target, distance) instead: pull back for
// context, traverse at the wider scale, then approach the new subject.
// Interpolation stays reversible and reduces to log zoom at a fixed target.
function tourPose(a, b, t, out) {
  if (t <= 0) return a
  if (t >= 1) return b
  const travel = 2.6 * a.target.distanceTo(b.target)
  const arc = Math.acosh(1 + (travel ** 2 + (b.d - a.d) ** 2) / (2 * a.d * b.d))
  if (arc < 1e-5) return lerpPose(a, b, t, out)
  const left = Math.sinh((1 - t) * arc) / a.d
  const right = Math.sinh(t * arc) / b.d
  out.target.copy(a.target).lerp(b.target, right / (left + right))
  out.d = Math.min(MAX_D, Math.sinh(arc) / (left + right))
  slerpDir(a.dir, b.dir, t, out.dir)
  return out
}
const clonePose = (p) => ({ target: p.target.clone(), dir: p.dir.clone(), d: p.d })

/**
 * createCameraRig(ctx) -> cameraApi (§5.16) plus rig internals used by context.js:
 * { camera, magCamera, controls, update(dtMs), resize(w, h), viewports, isBusy(), ... }.
 * Needs ctx.renderer (canvas), ctx.solid (pick.js createSolid), ctx.bus, ctx.anchors, ctx.settings.
 */
export function createCameraRig(ctx) {
  const canvas = ctx.renderer.domElement
  const camera = new PerspectiveCamera(FOV_DEG, 1, 0.5, 60)
  camera.up.set(0, 0, 1)
  const magCamera = new PerspectiveCamera(FOV_DEG, 1, 0.5, 60)
  magCamera.up.set(0, 0, 1)
  setPose(camera, null, { target: v3(DEFAULT_TARGET), dir: v3(DEFAULT_DIR), d: dOfH(PRESETS.block) })

  const controls = new OrbitControls(camera, canvas)
  controls.enableDamping = true
  controls.dampingFactor = 0.08
  controls.zoomSpeed = 2.5
  controls.zoomToCursor = true
  controls.minDistance = MIN_D
  controls.maxDistance = MAX_D
  controls.cursor.set(...CURSOR)
  controls.maxTargetRadius = MAX_TARGET_RADIUS
  controls.rotateSpeed = 0.6
  controls.screenSpacePanning = true
  controls.maxPolarAngle = Math.PI * 0.95
  controls.touches = { ONE: TOUCH.ROTATE, TWO: TOUCH.DOLLY_PAN }
  controls.mouseButtons = { LEFT: MOUSE.ROTATE, MIDDLE: MOUSE.DOLLY, RIGHT: MOUSE.PAN }
  controls.target.set(...DEFAULT_TARGET)
  controls.update()
  // never controls.listenToKeyEvents(): WP5 owns the keyboard map and drives the camera through cameraApi

  const solid = ctx.solid
  const vpMain = { id: 'main', camera, rect: { x: 0, y: 0, w: 1, h: 1 }, H: PRESETS.block, d: dOfH(PRESETS.block), mmPerPx: 0, pixelRatio: 1, target: [...DEFAULT_TARGET], dir: [...DEFAULT_DIR], active: true, near: camera.near, far: camera.far, dBlock: 0 }
  const vpMag = { id: 'magnifier', camera: magCamera, rect: null, H: 1, d: 1, mmPerPx: 0, pixelRatio: 1, target: [0, 0, 0], dir: [...DEFAULT_DIR], active: false, near: 0.1, far: 30, dBlock: 0 }
  const viewports = { main: vpMain, magnifier: vpMag }

  let flight = null // { from, to, t0, ms, resolve }
  let lastUser = -Infinity
  let manualView = false
  let manualFrame = -1
  let rejoin = null
  let stopsSuspendedAt = -1 // stop index during which the user took over (§5.10 rule 4)
  let lastStop = -1
  let magView = null // last magnifier:set payload
  let magPose = null // resolved pose
  let magDirty = false
  let hostW = 1
  let hostH = 1
  let lastD = dOfH(PRESETS.block)
  // last emitted view per viewport: [H, mmPerPx, target xyz, dir xyz, active, rect w, rect h] (preallocated:
  // update() runs every frame and must not allocate, §6 general acceptance)
  const lastView = { main: new Float64Array(11), magnifier: new Float64Array(11) }
  const hasLastView = { main: false, magnifier: false }
  const keyTmp = new Float64Array(11)
  const tmpPose = { target: new Vector3(), dir: new Vector3(), d: 1 }
  const dirTmp = new Vector3()

  const now = () => performance.now()
  const reducedMotion = () =>
    !!ctx.settings?.reducedMotion || (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches)
  const autoCamera = () => ctx.settings?.autoCamera !== false
  const glass = () => !!ctx.display?.glass

  function setPose(cam, ctrl, pose) {
    cam.position.copy(pose.target).addScaledVector(pose.dir, pose.d)
    cam.lookAt(pose.target)
    cam.updateMatrixWorld()
    if (ctrl) {
      ctrl.target.copy(pose.target)
      // a programmatic pose (view, flight, stops camera, preset) is not a user zoom: without this, update() saw
      // the shorter distance as a wheel zoom-in and retarget() moved a requested buried target (e.g. acceptance 6's
      // target 2 mm inside the -y face) to the visible face, changing H, mmPerPx and the orbit pivot
      lastD = pose.d
    }
  }
  function currentPose() {
    const dir = camera.position.clone().sub(controls.target)
    const d = dir.length() || 1
    return { target: controls.target.clone(), dir: dir.divideScalar(d), d }
  }

  // ---- views ------------------------------------------------------------------------------
  function resolveTarget(target, near = null) {
    if (target === undefined || target === null) return null
    if (Array.isArray(target)) return v3(target)
    if (target.isVector3) return target.clone()
    const ref = near ? [near.x, near.y, near.z] : vpMain.target
    const p = ctx.anchors.get(target, { viewport: 'main', target: ref, H: vpMain.H })
    return p ? v3(p) : null
  }
  function resolveDir(dir, targetRef, fallback) {
    if (Array.isArray(dir)) return v3(dir).normalize()
    if (dir && dir.isVector3) return dir.clone().normalize()
    if (typeof dir === 'string') {
      const w = dir.toLowerCase().replace(/\s+view$/, '')
      if (w === 'face-on' || w === 'face') {
        const m = typeof targetRef === 'string' ? /^face:([+-]?)([xy])/.exec(targetRef) : null
        if (m) return m[2] === 'x' ? v3([m[1] === '-' ? -1 : 1, 0, 0]) : v3([0, m[1] === '-' ? -1 : 1, 0])
        return fallback.clone()
      }
      if (w === 'side') {
        const h = new Vector3(fallback.x, fallback.y, 0)
        if (h.lengthSq() < 1e-6) h.set(-1, -1, 0)
        return h.normalize().multiplyScalar(0.985).setZ(0.17).normalize()
      }
      if (DIR_WORDS[w]) return v3(DIR_WORDS[w])
    }
    return fallback.clone()
  }
  /** view {target, dir?, H?} -> pose | null (target not resolvable now) */
  function resolveView(view, base = currentPose(), near = null) {
    if (!view) return null
    const target = view.target === undefined ? base.target.clone() : resolveTarget(view.target, near)
    if (!target) return null
    const dir = resolveDir(view.dir, view.target, base.dir)
    // Keep a whole anatomical unit in frame on portrait screens. Apply
    // the same fit to both ends of a flight so adjacent stops join.
    const H = view.minWidth && camera.aspect < 1 ? Math.max(view.H, view.minWidth / camera.aspect) : view.H
    const d = Math.min(MAX_D, Math.max(MIN_D, H ? dOfH(H) : view.d ?? base.d))
    return fitBlock({ target, dir, d })
  }

  // ---- flights ----------------------------------------------------------------------------
  function endFlight(done) {
    if (!flight) return
    const f = flight
    flight = null
    controls.enableDamping = true
    f.resolve(done)
  }
  function flyToPose(pose, ms = FLIGHT_MS) {
    endFlight(false)
    if (ms <= 0 || reducedMotion()) {
      setPose(camera, controls, pose)
      controls.update()
      return Promise.resolve(true)
    }
    return new Promise((resolve) => {
      controls.enableDamping = false // §5.7: damping is disabled during flights
      flight = { from: currentPose(), to: clonePose(pose), t0: now(), ms, resolve }
    })
  }
  function flyTo(view, { ms = FLIGHT_MS } = {}) {
    let pose
    try {
      pose = resolveView(view)
    } catch (e) {
      return Promise.reject(e)
    }
    if (!pose) return Promise.resolve(false)
    return flyToPose(pose, ms)
  }

  function markUserInteraction() {
    lastUser = now()
    manualView = true
    manualFrame = ctx.state?.keyframeIndex ?? -1
    rejoin = null
    stopsSuspendedAt = lastStop
    endFlight(false)
  }
  const userRecently = () => now() - lastUser < USER_HOLD_MS

  // ---- presets (§1.3) ---------------------------------------------------------------------
  // Block returns to the default view; the others zoom onto what is at the centre of the main view (the first
  // tissue boundary hit), keeping the viewing direction, so the target sits where the camera can reach it.
  // Portrait viewports (aspect < 1): the Block framing keeps >= 25 mm of visible WIDTH so the whole 10 mm block
  // fits a phone (LEAD RESOLUTION LR-11, from WP1b-8); landscape keeps the §1.3 H = 20 mm exactly.
  const blockH = () => {
    const a = hostW / hostH
    return a < 1 ? Math.min(hOfD(MAX_D), Math.max(PRESETS.block, 25 / a)) : PRESETS.block // capped by the 60 mm orbit limit
  }
  // FF framing: on a desktop layout the Block view (default target, direction and H) is slid on screen so the block's
  // projected outline is centred between the top bar and the timeline bar: at 1280x800 the near bottom corner sat
  // ~90 px below the timeline's top edge, hiding the block's contact shadow. Only the TARGET moves (along the
  // camera's screen-up axis); H, the direction and so the scale bar / Field readout are unchanged and truthful. Phone
  // layouts (max-width 899 px; the bottom sheet) keep LR-11's framing untouched. The shift is computed from the DOM
  // free rect (ui/viewrect.js) when the pose is resolved, and again on resize while the camera holds the Block view.
  const blockCam = new PerspectiveCamera(FOV_DEG, 1, 0.1, 100)
  blockCam.up.set(0, 0, 1)
  const cornerTmp = new Vector3()
  function freeRectDesktop() {
    if (typeof document === 'undefined' || typeof matchMedia !== 'function') return null
    if (matchMedia('(max-width: 899px)').matches) return null
    try {
      return visibleRect({ narrow: false })
    } catch {
      return null
    }
  }
  const isBlockPose = (pose) =>
    pose.target.distanceToSquared(v3(DEFAULT_TARGET)) < 1e-10 && pose.dir.dot(v3(DEFAULT_DIR)) > 0.99999 && Math.abs(pose.d / dOfH(blockH()) - 1) < 1e-6
  /** Block-view target whose projected block outline is vertically centred in the free part of the canvas. */
  function blockFitTarget(dir, d) {
    const T = v3(DEFAULT_TARGET)
    const r = freeRectDesktop()
    if (!r || !(r.h > 0)) return T
    blockCam.aspect = r.w / r.h
    blockCam.updateProjectionMatrix()
    const up = new Vector3(0, 0, 1).sub(dir.clone().multiplyScalar(dir.z)).normalize() // screen-up at the target
    const mmPerPx = hOfD(d) / r.h
    for (let it = 0; it < 3; it++) {
      blockCam.position.copy(T).addScaledVector(dir, d)
      blockCam.lookAt(T)
      blockCam.updateMatrixWorld()
      let y0 = Infinity
      let y1 = -Infinity
      for (const x of [-5, 5]) for (const y of [-5, 5]) for (const z of [solid.zTopMax, -10]) {
        cornerTmp.set(x, y, z).project(blockCam)
        const sy = ((1 - cornerTmp.y) / 2) * r.h
        y0 = Math.min(y0, sy)
        y1 = Math.max(y1, sy)
      }
      const dy = (r.y0 + r.y1) / 2 - (y0 + y1) / 2 // px the block must move down on screen
      if (Math.abs(dy) < 0.5) break
      T.addScaledVector(up, dy * mmPerPx) // the target moves up -> the block moves down on screen, and vice versa
    }
    return T
  }
  /** A resolved pose that is exactly the Block view gets the desktop fit (resolveView, presets, stops base view). */
  let lastBlockFit = null
  function fitBlock(pose) {
    if (pose && isBlockPose(pose)) {
      pose.target.copy(blockFitTarget(pose.dir, pose.d))
      lastBlockFit = pose.target.clone()
    }
    return pose
  }
  function presetPose(name) {
    const H = PRESETS[name]
    if (H === undefined) throw new Error(`cameraApi.preset: unknown preset '${name}'`)
    if (name === 'block') return fitBlock({ target: v3(DEFAULT_TARGET), dir: v3(DEFAULT_DIR), d: dOfH(blockH()) })
    const pose = currentPose()
    const dir = pose.dir.clone().negate()
    // (FF-V1) from the FITTED Block view the screen centre lies on the block's near vertical corner, so the zoom ray
    // landed on a side face (Surface showed fat and muscle). The zoom presets start from the unfitted Block pose there.
    const origin = camera.position.clone()
    if (lastBlockFit && pose.target.distanceToSquared(lastBlockFit) < 1e-10 && pose.dir.dot(v3(DEFAULT_DIR)) > 0.99999) origin.copy(v3(DEFAULT_TARGET)).addScaledVector(pose.dir, pose.d)
    const hit = ctx.pick?.intersect({ origin, direction: dir }, { vp: vpMain, providersToo: false })
    let target
    if (hit) target = v3(hit.point)
    else {
      const x = Math.max(-4.5, Math.min(4.5, pose.target.x))
      const y = Math.max(-4.5, Math.min(4.5, pose.target.y))
      target = new Vector3(x, y, solid.zTop(x, y))
    }
    return { target, dir: pose.dir, d: dOfH(H) }
  }

  // ---- keep-outside, retarget, near/far ---------------------------------------------------
  const margin = (d) => Math.max(0.002, 0.01 * d)
  /** Keep a camera outside the tissue (§5.7): push it along the ray from its target. Glass mode may enter. */
  function keepOutside(cam, target) {
    if (glass()) return false
    const p = cam.position
    if (!solid.inside(p.x, p.y, p.z)) return false
    const o = target.toArray()
    const dv = p.clone().sub(target)
    const d = dv.length()
    if (d < 1e-9) return false
    dv.divideScalar(d)
    const dir = dv.toArray()
    const m = margin(d)
    if (solid.inside(o[0], o[1], o[2])) {
      // target in tissue: move back to where the ray from the target leaves it
      const span = rayBox(o, dir, solid.zTopMax)
      const tExit = solid.crossing(o, dir, 0, (span ? span[1] : 20) + 0.01, false, Math.max(5e-4, d * 0.002))
      if (tExit === null) return false
      p.copy(target).addScaledVector(dv, tExit + m)
    } else {
      // target in air: move forward to where the ray from the target first enters the tissue
      const tIn = solid.crossing(o, dir, 0, d, true, Math.max(5e-4, d * 0.002))
      if (tIn === null) return false
      p.copy(target).addScaledVector(dv, Math.max(MIN_D * 0.5, tIn - m))
    }
    cam.lookAt(target)
    cam.updateMatrixWorld()
    return true
  }

  /** After a zoom with the target buried in tissue, move the target forward to the visible boundary on the view ray
   * (camera unchanged), so zoom-to-cursor can keep approaching the surface instead of stalling at the buried target's
   * depth. With the target floating in AIR in front of the tissue (zoom-to-cursor places it `newRadius` ahead of the
   * camera, off the face it was on; QC UX-1), move it onto the first tissue hit beyond it on the same ray: dolly then
   * approaches the face, and H / mmPerPx / the scale bar describe the plane actually being looked at (they were
   * computed at the air target, up to ~30x off at the minimum zoom). */
  function retarget() {
    const t = controls.target
    const o = camera.position.toArray()
    const fwd = t.clone().sub(camera.position)
    const d = fwd.length()
    if (!(d > 1e-9)) return
    fwd.divideScalar(d)
    const f = fwd.toArray()
    if (solid.inside(t.x, t.y, t.z)) {
      const s = solid.crossing(o, f, 0, d, true, Math.max(2e-4, d * 0.002))
      if (s !== null && s < 0.5 * d) controls.target.copy(camera.position).addScaledVector(fwd, Math.max(MIN_D, s))
      return
    }
    const span = rayBox(o, f, solid.zTopMax)
    if (!span || span[1] <= d) return
    // search a bounded stretch beyond the target (a face a few radii away), about 1-2 % of d per step
    const t0 = Math.max(d, span[0])
    const t1 = Math.min(span[1], d * 10 + 0.2)
    const s = solid.crossing(o, f, t0, t1, true, Math.max(2e-4, d * 0.015))
    if (s !== null && s > d) controls.target.copy(camera.position).addScaledVector(fwd, s)
  }

  /** dBlock (§5.7): distance from the camera to the block solid, conservative near the relief. The block is the
   * AABB minus the microtome's removed half-space (SPEC-ERRATA WP1b-2), which is again a box: a camera parked in
   * the removed half facing the cut face keeps a useful near plane instead of 0.001 mm. */
  function distToBlock(p) {
    if (glass() && solid.inside(p.x, p.y, p.z)) return 0
    const top = solid.zTopMax
    let x0 = -5
    let y0 = -5
    const mt = ctx.display?.microtome
    if (mt && mt.pos > -5 && mt.pos < 5) {
      if (mt.axis === 'y') y0 = mt.pos
      else x0 = mt.pos
    }
    const inFoot = p.x >= x0 && p.x <= 5 && p.y >= y0 && p.y <= 5
    if (!inFoot || p.z > top || p.z < -10) {
      const dx = Math.max(x0 - p.x, 0, p.x - 5)
      const dy = Math.max(y0 - p.y, 0, p.y - 5)
      const dz = Math.max(-10 - p.z, 0, p.z - top)
      const db = Math.sqrt(dx * dx + dy * dy + dz * dz)
      if (!inFoot || p.z < -10 || db > 0.25) return db
    }
    // over the footprint, close to the surface: vertical gap to the highest surface point nearby
    let g = p.z - solid.zTop(p.x, p.y)
    for (let it = 0; it < 2 && g > 0; it++) {
      const r = g
      let m = -Infinity
      for (let k = 0; k < 8; k++) {
        const a = (k * Math.PI) / 4
        const x = Math.max(x0, Math.min(5, p.x + r * Math.cos(a)))
        const y = Math.max(y0, Math.min(5, p.y + r * Math.sin(a)))
        m = Math.max(m, solid.zTop(x, y))
      }
      g = Math.min(g, p.z - m)
    }
    return Math.max(0, g)
  }

  /** §5.7: near = clamp(min(0.2 d, 0.5 dBlock), 0.001, 2); far = d + 25; reproject only on > 5 % change. */
  function updateClip(vp, d) {
    const cam = vp.camera
    const dBlock = distToBlock(cam.position)
    const near = Math.min(2, Math.max(0.001, Math.min(0.2 * d, 0.5 * dBlock)))
    const far = d + 25
    vp.dBlock = dBlock
    if (Math.abs(near - cam.near) > 0.05 * cam.near || Math.abs(far - cam.far) > 0.05 * cam.far) {
      cam.near = near
      cam.far = far
      cam.updateProjectionMatrix()
    }
    vp.near = cam.near
    vp.far = cam.far
  }

  // ---- auto camera (§5.10 rule 4) ---------------------------------------------------------
  const STOPS_RETRY_FRAMES = 240
  let stopsRetry = 0
  function applyStopsCamera() {
    const eng = ctx.engine
    if (!eng?.current?.def) return
    const blend = eng.stopsBlend()
    if (!blend) return
    if (blend.stop !== lastStop) {
      lastStop = blend.stop
      if (stopsSuspendedAt !== blend.stop) stopsSuspendedAt = -1
    }
    if (stopsSuspendedAt === blend.stop || !blend.to) return
    try {
      // missing dir / H resolve against the default view, not the current camera, so the pose stays a pure
      // function of sec (§5.10 rule 4)
      const base = { target: v3(DEFAULT_TARGET), dir: v3(DEFAULT_DIR), d: dOfH(blockH()) }
      // `brick:` stop targets ("nearest instance") are searched from the PREVIOUS stop's target, not from wherever
      // the camera happens to be, so a stop always lands on the same cell (SPEC-ERRATA INT-8)
      const fromPose = blend.from ? resolveView(blend.from, base) : null
      let to = resolveView(blend.to, base, fromPose?.target ?? null)
      // a `brick:` stop target resolves only once the bricks around it are live, and they go live only once the
      // camera is near: hold the stop's framing on the previous stop's target meanwhile and retry per frame for a
      // while (INTEGRATION, SPEC-ERRATA INT-8; tour stop 10 used to keep stop 9's pose, or the Block view)
      if (!to) {
        if (stopsRetry === 0) stopsRetry = STOPS_RETRY_FRAMES
        const t = blend.to.target
        if (!(typeof t === 'string' && t.startsWith('brick:') && fromPose)) return
        to = resolveView({ ...blend.to, target: [fromPose.target.x, fromPose.target.y, fromPose.target.z] }, base)
        if (!to) return
      } else stopsRetry = 0
      // Withdraw from a deep section before restoring the removed tissue.
      // Otherwise a palette/cut switch can strand the eye inside a vessel.
      const instant = reducedMotion()
      if (!instant && fromPose && blend.from?.exitH) fromPose.d = dOfH(blend.from.exitH)
      if (!instant && blend.to.exitH) {
        const f = Math.max(0, Math.min(1, (eng.current.sec - blend.stop - 0.75) / 0.25))
        to.d *= Math.pow(dOfH(blend.to.exitH) / to.d, f * f * (3 - 2 * f))
      }
      // A small azimuth change reveals depth without moving the focal
      // point. Start and end at rest on the authored pose, including seeks.
      if (!instant && blend.to.swingDeg && blend.alpha === 1) {
        const start = blend.to.arrival ?? 0.25
        const f = Math.max(0, Math.min(1, (eng.current.sec - blend.stop - start) / (1 - start)))
        const yaw = blend.to.swingDeg * Math.PI / 180 * Math.sin(Math.PI * f) ** 2
        const { x, y } = to.dir
        to.dir.x = x * Math.cos(yaw) - y * Math.sin(yaw)
        to.dir.y = x * Math.sin(yaw) + y * Math.cos(yaw)
      }
      const from = blend.from && blend.alpha < 1 ? fromPose ?? to : to
      endFlight(false)
      setPose(camera, controls, tourPose(from, to, instant ? 1 : blend.alpha, tmpPose))
      controls.update()
    } catch (e) {
      console.error('[skin-deep] stops camera:', e)
    }
  }

  // Continuous clocks arrive at a subject on its tick, including the last
  // frame. The same pose works for playback, a paused seek and a reversal.
  function applyScenarioCamera(blend, index, seek) {
    if (seek) {
      lastUser = -Infinity
      manualView = false
      rejoin = null
    }
    if (userRecently()) return
    const instant = reducedMotion()
    const alpha = instant ? 0 : blend.alpha
    if (instant && index !== manualFrame) manualView = false
    if (manualView) {
      // A gesture holds the chosen view through the rest of the current
      // shot. Rejoin from the actual eye position at the next approach.
      if (!alpha || alpha > 0.15 || flight) return
      rejoin = { pose: currentPose(), index, start: alpha }
      manualView = false
    }
    if (rejoin && (instant || rejoin.index !== index)) rejoin = null
    const from = rejoin?.pose ?? resolveView(blend.from)
    if (!from) return
    const to = alpha ? resolveView(blend.to, from) : from
    const t = rejoin ? (alpha - rejoin.start) / (1 - rejoin.start) : alpha
    endFlight(false)
    setPose(camera, controls, tourPose(from, to ?? from, t, tmpPose))
    controls.update()
  }

  let scenarioChanged = false
  ctx.bus.on(EVENTS.TIME_CHANGED, ({ camera: cue }) => {
    if (!cue) return
    const { opening, blend, seek, advanced } = cue
    const eng = ctx.engine
    const state = eng.state
    if (opening) {
      // Entry/replay is a direct navigation request. Discard a pending
      // preset flight and flush OrbitControls inertia before the new pose.
      lastUser = -Infinity
      manualView = false
      rejoin = null
      stopsSuspendedAt = -1
      stopsRetry = 0
      endFlight(false)
      controls.enableDamping = false
      controls.update()
      controls.enableDamping = true
      if (eng.stopsBlend()) applyStopsCamera()
      else if (state.view) flyTo(state.view, { ms: 0 }).catch((e) => console.error('[skin-deep] opening view:', e))
    } else if (autoCamera() && eng?.current?.def) {
      if (eng.stopsBlend()) applyStopsCamera()
      else if (blend && (seek || advanced || scenarioChanged)) {
        applyScenarioCamera(blend, state.keyframeIndex, seek)
      } else if (scenarioChanged && state.view && !userRecently()) {
        // A variant change keeps the current time and the manual camera hold.
        flyTo(state.view).catch((e) => console.error('[skin-deep] variant view:', e))
      }
    }
    scenarioChanged = false
    magDirty = true
  })
  // An explicit seek requests the authored view even after a manual gesture.
  ctx.bus.on(EVENTS.TIME_SET, () => {
    stopsSuspendedAt = -1
  })
  ctx.bus.on(EVENTS.SCENARIO_CHANGED, () => {
    lastStop = -1
    rejoin = null
    stopsSuspendedAt = -1
    scenarioChanged = true
  })
  ctx.bus.on(EVENTS.MAGNIFIER_SET, (view) => {
    magView = view ?? null
    magDirty = true
  })
  ctx.bus.on(EVENTS.MAGNIFIER_RECT, (rect) => {
    vpMag.rect = rect && rect.w > 1 && rect.h > 1 ? { x: rect.x, y: rect.y, w: rect.w, h: rect.h } : null
    magDirty = true
  })
  ctx.bus.on(EVENTS.FOCUS_REQUEST, (req) => {
    markUserInteraction()
    let view = req
    if (req?.labelId) {
      const def = ctx.labels?.get?.(req.labelId)
      if (!def) return
      view = def.focus ?? { target: def.anchor, H: def.maxH ? Math.min(vpMain.H, def.maxH * 0.6) : vpMain.H }
    }
    flyTo(view).catch((e) => console.error('[skin-deep] focus:', e))
  })

  // ---- pointer: tap = pick, double tap / double click = fly to the point at H / 4 (§5.19) ----------------
  const down = new Map() // pointerId -> { x, y, t, moved }
  let multi = false
  let lastTap = null
  canvas.addEventListener('pointerdown', (e) => {
    // event timestamps (input time), not handler time: a slow frame between the two taps must not break them
    down.set(e.pointerId, { x: e.clientX, y: e.clientY, t: e.timeStamp, moved: 0 })
    if (down.size > 1) multi = true
  })
  canvas.addEventListener('pointermove', (e) => {
    const p = down.get(e.pointerId)
    if (p) p.moved = Math.max(p.moved, Math.hypot(e.clientX - p.x, e.clientY - p.y))
  })
  const up = (e, cancelled) => {
    const p = down.get(e.pointerId)
    down.delete(e.pointerId)
    const wasMulti = multi
    if (down.size === 0) multi = false
    if (!p || cancelled || wasMulti || (e.pointerType === 'mouse' && e.button !== 0)) return
    const t = e.timeStamp
    if (t - p.t > TAP_MS || p.moved >= TAP_PX) return
    if (lastTap && t - lastTap.t < DTAP_MS && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < DTAP_PX) {
      lastTap = null
      markUserInteraction()
      const hit = ctx.pick.at(e.clientX, e.clientY)
      if (hit && hit.viewport === 'main') flyTo({ target: hit.point, H: vpMain.H / 4 })
      return
    }
    lastTap = { t, x: e.clientX, y: e.clientY }
    ctx.pick.emitAt(e.clientX, e.clientY)
  }
  canvas.addEventListener('pointerup', (e) => up(e, false))
  canvas.addEventListener('pointercancel', (e) => up(e, true))
  controls.addEventListener('start', () => markUserInteraction())

  // ---- per frame ----------------------------------------------------------------------------
  function resolveMagnifier() {
    magDirty = false
    if (!magView) {
      magPose = null
      return
    }
    try {
      magPose = resolveView(magView, currentPose())
    } catch (e) {
      console.error('[skin-deep] magnifier view:', e)
      magPose = null
    }
  }

  function syncViewport(vp, target, dirVec, d) {
    vp.d = d
    vp.H = hOfD(d)
    const hCss = vp.rect ? vp.rect.h : 1
    vp.mmPerPx = vp.H / Math.max(1, hCss)
    target.toArray(vp.target) // in place: no per-frame arrays
    dirVec.toArray(vp.dir)
    const k = keyTmp
    k[0] = vp.H
    k[1] = vp.mmPerPx
    k[2] = vp.target[0]
    k[3] = vp.target[1]
    k[4] = vp.target[2]
    k[5] = vp.dir[0]
    k[6] = vp.dir[1]
    k[7] = vp.dir[2]
    k[8] = vp.active ? 1 : 0
    k[9] = vp.rect ? vp.rect.w : 0
    k[10] = vp.rect ? vp.rect.h : 0
    const last = lastView[vp.id]
    let changed = !hasLastView[vp.id]
    for (let i = 0; i < 11 && !changed; i++) changed = Math.abs(k[i] - last[i]) > 1e-9 * Math.max(1, Math.abs(k[i]))
    if (changed) {
      last.set(k)
      hasLastView[vp.id] = true
      if (vp.active) ctx.bus.emit(EVENTS.VIEW_CHANGED, { viewport: vp.id, d: vp.d, H: vp.H, mmPerPx: vp.mmPerPx, target: [...vp.target], dir: [...vp.dir] })
    }
  }

  function update() {
    if (stopsRetry > 0 && !flight) {
      stopsRetry--
      const keep = stopsRetry
      if (autoCamera() && ctx.engine?.current?.def && ctx.engine.stopsBlend()) applyStopsCamera()
      if (stopsRetry !== 0) stopsRetry = keep // still unresolved: keep counting down instead of re-arming
    }
    // main camera
    if (flight) {
      const k = Math.min(1, (now() - flight.t0) / flight.ms)
      setPose(camera, controls, lerpPose(flight.from, flight.to, ease(k), tmpPose))
      controls.update()
      if (k >= 1) endFlight(true)
    } else {
      controls.rotateSpeed = lastD < 0.5 ? 0.4 : 0.6 // §5.7
      controls.update()
      // OrbitControls applies wheel / pinch zoom inside its event handlers, so compare with the last frame
      // (zoom-to-cursor may also have moved the target into the air in front of a face: retarget handles both)
      const d1 = camera.position.distanceTo(controls.target)
      if (d1 < lastD * 0.999 && !glass()) retarget()
    }
    keepOutside(camera, controls.target)
    const dMain = camera.position.distanceTo(controls.target)
    lastD = dMain
    updateClip(vpMain, dMain)
    syncViewport(vpMain, controls.target, dirTmp.copy(camera.position).sub(controls.target).normalize(), dMain)

    // magnifier camera
    if (magDirty) resolveMagnifier()
    vpMag.active = !!(magPose && vpMag.rect)
    if (vpMag.active) {
      setPose(magCamera, null, magPose)
      keepOutside(magCamera, magPose.target)
      const dm = magCamera.position.distanceTo(magPose.target)
      if (Math.abs(magCamera.aspect - vpMag.rect.w / vpMag.rect.h) > 1e-6) {
        magCamera.aspect = vpMag.rect.w / vpMag.rect.h
        magCamera.updateProjectionMatrix()
      }
      updateClip(vpMag, dm)
      syncViewport(vpMag, magPose.target, dirTmp.copy(magCamera.position).sub(magPose.target).normalize(), dm)
    } else hasLastView.magnifier = false
  }

  function resize(w, h, pixelRatio) {
    hostW = Math.max(1, w)
    hostH = Math.max(1, h)
    vpMain.pixelRatio = vpMag.pixelRatio = pixelRatio
    camera.aspect = hostW / hostH
    camera.updateProjectionMatrix()
    vpMain.rect.w = hostW // mutated in place: pick and lod hold this object
    vpMain.rect.h = hostH
    // FF framing: a camera still holding the fitted Block view (not moved since) is refitted to the new layout
    if (!flight && lastBlockFit) {
      const pose = currentPose()
      if (pose.target.distanceToSquared(lastBlockFit) < 1e-10 && pose.dir.dot(v3(DEFAULT_DIR)) > 0.99999) {
        const fitted = fitBlock({ target: v3(DEFAULT_TARGET), dir: v3(DEFAULT_DIR), d: dOfH(blockH()) })
        setPose(camera, controls, fitted)
        controls.update()
      }
    }
  }

  // ---- cameraApi (§5.16) ----------------------------------------------------------------------
  const api = {
    orbitBy(dAzRad, dPolRad) {
      markUserInteraction()
      const pose = currentPose()
      const az = Math.atan2(pose.dir.y, pose.dir.x) + dAzRad
      const pol = Math.min(controls.maxPolarAngle, Math.max(0.001, Math.acos(Math.max(-1, Math.min(1, pose.dir.z))) + dPolRad))
      pose.dir.set(Math.sin(pol) * Math.cos(az), Math.sin(pol) * Math.sin(az), Math.cos(pol))
      setPose(camera, controls, pose)
      controls.update()
    },
    zoomBy(factor) {
      markUserInteraction()
      const pose = currentPose()
      pose.d = Math.min(MAX_D, Math.max(MIN_D, pose.d * factor))
      setPose(camera, controls, pose)
      controls.update()
      if (factor < 1) retarget()
    },
    panBy(dxPx, dyPx) {
      markUserInteraction()
      const right = new Vector3().setFromMatrixColumn(camera.matrixWorld, 0)
      const upv = new Vector3().setFromMatrixColumn(camera.matrixWorld, 1)
      const s = vpMain.mmPerPx
      const off = right.multiplyScalar(-dxPx * s).addScaledVector(upv, dyPx * s)
      camera.position.add(off)
      controls.target.add(off)
      controls.update()
    },
    flyTo,
    preset(name) {
      markUserInteraction()
      return flyToPose(presetPose(name))
    },
    getView() {
      const p = currentPose()
      return { target: p.target.toArray(), dir: p.dir.toArray(), H: hOfD(p.d), d: p.d }
    },
    markUserInteraction,
  }

  return {
    api,
    camera,
    magCamera,
    controls,
    viewports,
    update,
    resize,
    resolveView,
    /** true while a flight is running */
    isBusy: () => !!flight || stopsRetry > 0,
    /** instant view set for tests (no flight, no user-interaction mark) */
    setView(view) {
      const pose = resolveView(view)
      if (!pose) return false
      endFlight(false)
      setPose(camera, controls, pose)
      controls.update()
      return true
    },
    info: () => ({ near: camera.near, far: camera.far, d: camera.position.distanceTo(controls.target), H: hOfD(camera.position.distanceTo(controls.target)), dBlock: vpMain.dBlock, inside: solid.inside(camera.position.x, camera.position.y, camera.position.z), camera: camera.position.toArray(), target: controls.target.toArray(), mmPerPx: vpMain.mmPerPx, magnifier: vpMag.active ? { H: vpMag.H, near: magCamera.near, dBlock: vpMag.dBlock, rect: vpMag.rect } : null }),
  }
}
