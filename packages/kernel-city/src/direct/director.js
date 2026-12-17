// The director: every frame, poses the cast, dresses the city and places the
// camera from the timeline state alone.
//
//   buildDirector({ scene, camera, renderer, city, cast, script, timeline, overlay }) -> { update(state), ctx }
//
// It dispatches by scene id to src/direct/scenes/<id>.js (each exports
// `default function (ctx, s)`, see kit.js). A scene with no module falls back
// to an establishing shot of its stage with its speaking cast stood there.
//
// Call order (film.js): city.update -> director.update -> cast.update -> overlay.
//
// Debug: with ?debug, window.__kc = { city, cast, renderer, ctx } and a camera
// override: window.__kcCam = { p: [x,y,z], at: [x,y,z], fov } replaces the
// scene's camera (tools/probe-cam.mjs uses it to scout positions).
import * as THREE from 'three'
import { makeKit, orbit, drift, E } from './kit.js'
import { isVoiceOver } from '../timeline.js'

const modules = import.meta.glob('./scenes/*.js', { eager: true })
const SCENES = {}
for (const [path, mod] of Object.entries(modules)) SCENES[path.replace(/^.*\/(.+)\.js$/, '$1')] = mod.default

// ---------------------------------------------------------------- fallback staging
// For a scene with no module yet: the speaking cast in a line at a stage
// anchor, a slow push from an establishing view. az: camera azimuth (0 =
// south of the stage looking north).
const FALLBACK = {
  failed_save: { stage: 'odette.house.door', az: 0.25, far: 30, near: 9 },
  books: { stage: 'dee.office.inside', az: 2.36, far: 3.8, near: 3.4, rise: 0.6, floorY: true },
  janitor: { stage: 'rota.yard', az: 0.3, far: 32, near: 9 },
  not_its_name: { stage: 'inode.yard.front', az: 0, far: 28, near: 8 },
  newsstand: { stage: 'pip.customer', at: { pip: 'pip.kiosk' }, az: -0.25, far: 16, near: 7 },
  hangup: { stage: 'gabby.street', az: 0.3, far: 32, near: 9 },
  house_down: { stage: 'inode.yard.front', az: 0, far: 28, near: 8 },
  tag: { stage: 'dee.office.door', az: -1.2, far: 16, near: 8, rise: 5 },
}

function fallback(ctx, s) {
  const { city, cast } = ctx
  const sid = s.scene.id
  const st = FALLBACK[sid] || {}
  const center = st.stage ? city.anchor(st.stage) : city.district(s.scene.district).center
  // voice-overs (dee_vo, the old narrator) are heard, not stood on the stage
  const who = [...new Set(s.scene.beats.map((b) => b.who).filter((w) => !isVoiceOver(w)))]
  const az = st.az ?? 0
  const dir = new THREE.Vector3(Math.sin(az), 0, Math.cos(az))
  const side = new THREE.Vector3(dir.z, 0, -dir.x)
  const face = Math.atan2(dir.x, dir.z)
  const atIds = Object.keys(st.at || {})
  const line = who.filter((id) => !atIds.includes(id))
  line.forEach((id, i) => {
    const p = center.clone().addScaledVector(side, (i - (line.length - 1) / 2) * 1.7)
    if (!st.floorY) p.y = city.groundY(p.x, p.z)
    ctx.set(cast.get(id), { pos: p, facing: face })
  })
  for (const [id, a] of Object.entries(st.at || {})) {
    const pos = city.anchor(a)
    // Pip stands on a step inside the kiosk (the counter top is 1.25 m up)
    if (id === 'pip') pos.add(new THREE.Vector3(0, 0.85, 0.4))
    ctx.set(cast.get(id), { pos, facing: city.facing(a), pose: id === 'pip' ? 'counter' : 'idle' })
  }
  const k = E.glide(s.st / 6)
  const far = st.far ?? 30
  const near = st.near ?? 9
  const look = center.clone().add(new THREE.Vector3(0, 1.1, 0))
  const d = THREE.MathUtils.lerp(far, near, k)
  const el = Math.atan2(THREE.MathUtils.lerp(st.rise ?? far * 0.35, 1.0, k), d)
  ctx.cam(drift(orbit(look, { r: d, az, el, fov: 38 }), s.t, { amp: 0.05 }))
  if (st.stage && st.stage.startsWith('dee.office')) ctx.shadowAt(center, 9)
}

export function buildDirector(env) {
  const { camera, city, cast, renderer } = env
  const ctx = makeKit(env)
  const DEBUG = typeof location !== 'undefined' && new URLSearchParams(location.search).has('debug')
  if (DEBUG) window.__kc = { city, cast, renderer, ctx }
  const up = new THREE.Vector3(0, 1, 0)

  function applyCam(spec) {
    camera.position.copy(spec.p)
    camera.up.copy(up)
    camera.lookAt(spec.at)
    if (spec.roll) camera.rotateZ(spec.roll)
    if (Math.abs(camera.fov - spec.fov) > 1e-4) {
      camera.fov = spec.fov
      camera.updateProjectionMatrix()
    }
  }

  return {
    ctx,
    update(s) {
      ctx.begin(s)
      const fn = SCENES[s.scene.id]
      if (fn) fn(ctx, s)
      else fallback(ctx, s)
      let spec = ctx.finish()
      if (!spec) {
        // a scene that set no camera: the district from above
        const c = city.district(s.scene.district).center
        spec = orbit(c, { r: 60, az: 0.4, el: 0.45, fov: 40 })
      }
      if (DEBUG && window.__kcCam) {
        const o = window.__kcCam
        spec = { p: new THREE.Vector3(...o.p), at: new THREE.Vector3(...o.at), fov: o.fov || 40, roll: 0 }
      }
      if (!s.freeCamera) applyCam(spec)
      ctx.late()
    },
  }
}
