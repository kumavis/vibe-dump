// The director's toolkit: everything a scene module needs to stage a moment
// of the film declaratively, as a pure function of state.
//
//   import { E, shot, orbit, ... } from '../kit.js'     (pure helpers)
//   export default function (ctx, s) { ... }            (a scene module)
//
// A scene module (src/direct/scenes/<sceneId>.js) is called once per frame
// with the kit context `ctx` and the timeline state `s` (ctx.s is the same
// object). It sets the figures it stages (ctx.set / stand / walk / track /
// ride / errand), dresses the city through its own API
// (ctx.city.sign(..).set(..), city.house(..).set(..)), adds kit props
// (puff / paper / fly / string / tape / fdString / prop) and ends with
// ctx.edit([...]) (or ctx.cam(spec)) to place the camera.
//
// CONVENTIONS for scene authors
//  - Time: mark moments with ctx.at(k, dx) (beat k start + dx seconds),
//    ctx.said(k) (end of its speech), ctx.end(k) (end incl. hold); convert to
//    0..1 with ctx.u(t0, t1, E.glide). Never keep state between frames.
//  - Cuts: one ctx.edit list per scene; cut on beat boundaries (at(k)) or at
//    a motivated point inside a beat (at(k, 2.9)). Hold a shot >= 1.5 s.
//    Don't cut between two shots of the same subject at a similar size and
//    angle (a jump cut): change size and angle, or move the camera.
//  - Staging: figures face +Z at facing 0; walk() drops points onto the
//    walking surface. A figure not set this frame is hidden by cast.update.
//  - The speaker gets talk = s.talk and the 'chatty' face from ctx.set
//    automatically; give an explicit emote to override. Voice-over lines
//    (s.speaking 'dee_vo', legacy 'narrator'; s.vo true) move no mouth: test
//    s.speaking === 'dee' for Dee talking on screen.
//  - Characters only cross the cliff by lift (ride / errand). Kernel staff
//    never come up. Commands are minis (errand); a command under strace
//    forks from Tracy (errand({ from: tracy })).
//  - Props: key every prop with the scene id ('cold_open.page0'); a prop
//    shows only on frames that call it, so it can't leak into another scene.
//  - Camera positions: scout them (?debug + window.__kcCam, see director.js);
//    the city has real walls, so computed offsets land inside buildings.
//  - Riders in lift cages are only visible through the cage's side bars:
//    shoot rides from the east-south-east (see ride()).
//
// DETERMINISM: nothing here keeps a clock or accumulates frame to frame. Every
// value is computed from s.t (absolute seconds) and the scene's beat times.
// Random-looking variation comes from hash(). Caches (ctx.prop) hold
// geometry and materials only, never time. Camera-facing props are oriented
// in ctx.late(), after this frame's camera is placed.
import * as THREE from 'three'
import { hash, POSES } from '../world/rig.js'
import { Dots, Ribbon, PAL, cachedText } from '../world/cast/common.js'

// ================================================================ numbers and time
export const clamp01 = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x)
export const lerp = (a, b, u) => a + (b - a) * u
// linear 0..1 of x through [a, b] (clamped)
export const phase = (x, a, b) => (b === a ? (x >= b ? 1 : 0) : clamp01((x - a) / (b - a)))
// ease curves: functions 0..1 -> 0..1
export const E = {
  linear: (u) => clamp01(u),
  in: (u) => clamp01(u) ** 2,
  out: (u) => 1 - (1 - clamp01(u)) ** 2,
  inOut: (u) => ((u = clamp01(u)), u * u * (3 - 2 * u)),
  // slower start and stop than inOut: camera moves
  glide: (u) => ((u = clamp01(u)), u * u * u * (u * (u * 6 - 15) + 10)),
  cubicOut: (u) => 1 - (1 - clamp01(u)) ** 3,
  cubicIn: (u) => clamp01(u) ** 3,
  // overshoot and settle (a sign springing up)
  back: (u) => ((u = clamp01(u)), 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2),
  // up and down again over 0..1
  bump: (u) => Math.sin(Math.PI * clamp01(u)),
}
// characters animate on twos (DESIGN): pose time stepped at 12 fps. The cast's
// set() already steps t and the stride; use twos() for anything else a
// character carries (a prop's sway, a ticket's flutter).
export const twos = (t) => Math.floor(t * 12 + 1e-6) / 12
// the camera's clock: 30 fps. Used for camera *shake* only — the camera moves
// smoothly; a 60 fps player still renders every frame.
export const ones = (t) => Math.floor(t * 30 + 1e-6) / 30
// shortest-way angle blend
export function lerpAngle(a, b, u) {
  let d = (b - a) % (Math.PI * 2)
  if (d > Math.PI) d -= Math.PI * 2
  if (d < -Math.PI) d += Math.PI * 2
  return a + d * u
}
// the facing (radians about +Y, 0 = +Z) that looks from a to b
export const faceTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z)

// director poses the cast files don't have
Object.assign(POSES, {
  // the right hand held high (a ticket shown over a lift's door panel)
  raise: { lsz: 0.13, lex: -0.2, rsx: -0.35, rsz: -2.55, rex: -0.3, hx: -0.12 },
})

const v3 = (x, y, z) => new THREE.Vector3(x, y, z)
const _v = new THREE.Vector3()

// ================================================================ camera specs
// A camera spec is a plain object { p: Vector3, at: Vector3, fov, roll }.
// Build them with these helpers; blend them with mixShot; apply one per frame
// with ctx.cam(spec) or ctx.edit(list).
export function shot(p, at, fov = 40, roll = 0) {
  return { p: p.clone(), at: at.clone(), fov, roll }
}
export function mixShot(a, b, u) {
  return {
    p: a.p.clone().lerp(b.p, u),
    at: a.at.clone().lerp(b.at, u),
    fov: lerp(a.fov, b.fov, u),
    roll: lerp(a.roll || 0, b.roll || 0, u),
  }
}
// a shot through several keyframe shots, u 0..1 across them (Catmull-Rom on
// position and target, so a crane through three keys doesn't kink)
export function pathShot(keys, u) {
  if (keys.length === 1) return { ...keys[0] }
  if (keys.length === 2) return mixShot(keys[0], keys[1], u)
  const P = new THREE.CatmullRomCurve3(keys.map((k) => k.p), false, 'centripetal')
  const A = new THREE.CatmullRomCurve3(keys.map((k) => k.at), false, 'centripetal')
  const x = clamp01(u) * (keys.length - 1)
  const i = Math.min(keys.length - 2, Math.floor(x))
  const f = x - i
  return { p: P.getPoint(clamp01(u)), at: A.getPoint(clamp01(u)), fov: lerp(keys[i].fov, keys[i + 1].fov, f), roll: lerp(keys[i].roll || 0, keys[i + 1].roll || 0, f) }
}
// a camera on a sphere round a target: az 0 = south of it looking north
// (toward -Z), az +π/2 = east of it looking west; el up from the horizon.
export function orbit(at, { r = 10, az = 0, el = 0.2, fov = 40, roll = 0 } = {}) {
  const p = v3(at.x + Math.sin(az) * Math.cos(el) * r, at.y + Math.sin(el) * r, at.z + Math.cos(az) * Math.cos(el) * r)
  return { p, at: at.clone(), fov, roll }
}
// move the camera toward (k > 0) or away from (k < 0) its target, as a
// fraction of the distance
export function push(spec, k) {
  return { ...spec, p: spec.p.clone().lerp(spec.at, k) }
}
// slide camera and target together (a truck / pedestal), in world metres
export function slide(spec, d) {
  const o = d.isVector3 ? d : v3(...d)
  return { ...spec, p: spec.p.clone().add(o), at: spec.at.clone().add(o) }
}
// a slow, deterministic float (the camera "breathing" on a tripod head):
// amp in metres at the camera, a different phase on each axis
export function drift(spec, t, { amp = 0.12, rate = 0.11, seed = 0 } = {}) {
  const a = (k) => Math.sin(t * rate * Math.PI * 2 * (1 + 0.37 * k) + hash(seed + k) * 6.28)
  return { ...spec, p: spec.p.clone().add(v3(a(1) * amp, a(2) * amp * 0.6, a(3) * amp * 0.5)) }
}
// a section view: the camera square-on to the cliff's cut face, south of it,
// looking north at (x, y). `side` shifts the camera east (+) / west (-) while
// keeping the target, for a three-quarter look into a lift cage.
export function section(x, y, { dist = 24, fov = 34, side = 0, rise = 1.5, z = -64 } = {}) {
  return { p: v3(x + side, y + rise, z + dist), at: v3(x, y, z), fov, roll: 0 }
}

// ================================================================ the context
export function makeKit({ scene, camera, renderer, city, cast, script, timeline, overlay }) {
  const propsRoot = new THREE.Group()
  propsRoot.name = 'director-props'
  scene.add(propsRoot)
  const props = new Map() // key -> { obj, touched }
  let camSpec = null
  // props that face the camera: oriented in late(), after the camera is placed
  // this frame (orienting them earlier would use the previous frame's camera)
  const billboards = []

  const ctx = {
    scene, camera, renderer, city, cast, script, timeline, overlay,
    s: null,
    propsRoot,

    // ------------------------------------------------------------ frame bookends (the director calls these)
    begin(s) {
      ctx.s = s
      camSpec = null
      billboards.length = 0
      for (const p of props.values()) p.touched = false
    },
    finish() {
      for (const p of props.values()) {
        const o = p.obj.root || p.obj
        if (o.isObject3D) o.visible = p.touched
      }
      return camSpec
    },
    // after the director has applied this frame's camera
    late() {
      camera.updateMatrixWorld()
      for (const [m, roll] of billboards) {
        m.quaternion.copy(camera.quaternion)
        if (roll) m.rotateZ(roll)
      }
    },
    get camSpec() {
      return camSpec
    },

    // ------------------------------------------------------------ time marks (absolute seconds)
    // at(k, dx): beat k's start + dx. k < 0 is the scene's start; k past the
    // last beat is the scene's end.
    at(k, dx = 0) {
      const sc = ctx.s.scene
      if (k < 0) return sc.t0 + dx
      if (k >= sc.beats.length) return sc.t1 + dx
      return sc.beats[k].t0 + dx
    },
    // end of beat k's line (speech only) + dx
    said(k, dx = 0) {
      const b = ctx.s.scene.beats[k]
      return b ? b.t0 + b.speech + dx : ctx.s.scene.t1 + dx
    },
    // end of beat k (its line plus any hold, i.e. where the next gap begins) + dx
    end(k, dx = 0) {
      const b = ctx.s.scene.beats[k]
      return b ? b.t1 + dx : ctx.s.scene.t1 + dx
    },
    // a fraction f of the way through beat k's line
    frac(k, f) {
      const b = ctx.s.scene.beats[k]
      return b.t0 + b.speech * f
    },
    // eased 0..1 of now through [t0, t1]
    u(t0, t1, ease = E.linear) {
      return ease(phase(ctx.s.t, t0, t1))
    },
    // seconds since t0 (negative before)
    since(t0) {
      return ctx.s.t - t0
    },
    within(t0, t1) {
      return ctx.s.t >= t0 && ctx.s.t < t1
    },
    // up over [a, a+fade], hold, down over [b-fade, b]
    env(a, b, fade = 0.3, ease = E.inOut) {
      const t = ctx.s.t
      return ease(phase(t, a, a + fade)) * (1 - ease(phase(t, b - fade, b)))
    },

    // ------------------------------------------------------------ points
    // P(x): a Vector3 from a Vector3, [x, y, z], an anchor name, or
    // [anchorName, dx, dy, dz]. Always a fresh copy.
    P(x) {
      if (x == null) return null
      if (x.isVector3) return x.clone()
      if (typeof x === 'string') return city.anchor(x)
      if (Array.isArray(x)) {
        if (typeof x[0] === 'string') return city.anchor(x[0]).add(v3(x[1] || 0, x[2] || 0, x[3] || 0))
        return v3(x[0], x[1], x[2])
      }
      if (x.root && x.root.isObject3D) return x.root.position.clone() // a figure
      throw new Error(`kit.P: can't make a point of ${JSON.stringify(x)}`)
    },
    // the same point dropped onto the walking surface below it
    G(x) {
      const p = ctx.P(x)
      p.y = city.groundY(p.x, p.z)
      return p
    },
    // where a figure's named point is this frame ('head', 'hand.r', 'tag3'...)
    pointOf(fig, name = 'head') {
      return fig.point(name)
    },

    // ------------------------------------------------------------ camera
    // apply a spec this frame (the last call wins)
    cam(spec) {
      camSpec = spec
      return spec
    },
    // An edit decision list: [[t, (k) => spec], ...] sorted by t. The entry in
    // force is the last whose t <= now; its function gets
    //   k = { t: seconds into the shot, dur: until the next cut (or Infinity),
    //         u(a, b, ease): eased 0..1 of shot-local seconds a..b,
    //         p: 0..1 through the whole shot }
    // Entries before the first t use the first. Cut on beat boundaries:
    // ctx.at(k). Returns the shot index in force.
    edit(list) {
      const t = ctx.s.t
      let i = 0
      for (let j = 0; j < list.length; j++) if (t >= list[j][0]) i = j
      const t0 = list[i][0]
      const t1 = i + 1 < list.length ? list[i + 1][0] : ctx.s.scene.t1
      const lt = Math.max(0, t - t0)
      const k = {
        t: lt,
        dur: t1 - t0,
        i,
        u: (a, b, ease = E.glide) => ease(phase(lt, a, b)),
        p: clamp01(lt / Math.max(1e-3, t1 - t0)),
      }
      ctx.shotIndex = i
      ctx.cam(list[i][1](k))
      return i
    },
    // a spec that looks at a figure's head (or other point) from an offset in
    // the figure's own frame: off = [right, up, forward] metres (forward =
    // the way it faces).
    onFig(fig, { off = [0.6, 0.15, 3.2], aim = 'head', aimOff = [0, 0, 0], fov = 35 } = {}) {
      const at = fig.point(aim).add(v3(...aimOff))
      const f = fig.root.rotation.y
      const fw = v3(Math.sin(f), 0, Math.cos(f))
      const rt = v3(-fw.z, 0, fw.x) // camera-right when looking at the figure's face: the figure's left
      const p = at.clone().addScaledVector(rt, off[0]).add(v3(0, off[1], 0)).addScaledVector(fw, off[2])
      return { p, at, fov, roll: 0 }
    },
    // the section crane: square-on to the cut face over lift n, the target
    // following y from y0 (cliff top) down to y1 (the Undercliff) with u
    sectionCrane(n, u, { y0 = 42, y1 = 17, dist = 24, fov = 34, side = 0, x = null } = {}) {
      const L = city.lift(n)
      return section(x ?? L.x, lerp(y0, y1, u), { dist, fov, side })
    },
    // tighten the shadow frustum round the action (the city resets it to the
    // wide one every frame)
    shadowAt(center, r = 12) {
      city.focusShadow(ctx.P(center), r)
    },
    // pin this frame's newest overlay card near a world point (or {x, y} in
    // frame fractions)
    pin(p) {
      overlay?.pinTo?.(p && (p.isVector3 || Array.isArray(p) || typeof p === 'string') ? ctx.P(p) : p)
    },

    // ------------------------------------------------------------ figures
    fig: (id) => cast.get(id),
    extra: (kind, key = 0) => cast.extra(kind, key),
    // set a figure this frame. Fills t (s.t) and talk: a figure whose id is
    // the speaker gets talk = s.talk (and the 'chatty' face, unless the scene
    // gives one). A voice-over ('dee_vo', 'narrator') is no figure's id, so it
    // moves no mouth: Dee on screen stays shut while her V.O. runs. Returns
    // the figure.
    set(fig, o = {}) {
      if (typeof fig === 'string') fig = cast.get(fig)
      const s = ctx.s
      const speaking = !!s.speaking && !s.vo && s.speaking === fig.id
      const out = { t: s.t, talk: speaking ? s.talk : 0, ...o }
      if (out.emote == null) out.emote = speaking ? 'chatty' : 'neutral'
      if (out.pos && !out.pos.isVector3) out.pos = ctx.P(out.pos)
      if (out.look && !out.look.isVector3) out.look = ctx.P(out.look)
      fig.set(out)
      return fig
    },
    // stand a figure at a spot. face: radians | a point/anchor/figure to face
    // | null (the anchor's own facing). Extra fields pass to set().
    stand(fig, where, face = null, o = {}) {
      if (typeof fig === 'string') fig = cast.get(fig)
      const pos = ctx.P(where)
      let facing = 0
      if (typeof face === 'number') facing = face
      else if (face == null) facing = typeof where === 'string' ? city.facing(where) : Array.isArray(where) && typeof where[0] === 'string' ? city.facing(where[0]) : 0
      else facing = faceTo(pos, ctx.P(face))
      return ctx.set(fig, { pos, facing, ...o })
    },
    // Walk a figure along a path (points/anchors) between t0 and t1, at an
    // even pace with a short start and stop. Before t0 it stands at the start
    // facing the first leg; after t1 at the end, turning over 0.4 s to
    // `face1` (radians / point) if given. The stride (walk phase) follows the
    // distance covered. Points are dropped onto the walking surface unless
    // o.keepY. Returns { pos, facing, u, moving, d, len }.
    walk(fig, path, t0, t1, o = {}) {
      if (typeof fig === 'string') fig = cast.get(fig)
      const { face1 = null, face0 = null, keepY = false, accel = 0.35, stride = null, ...rest } = o
      const pts = path.map((x) => (keepY ? ctx.P(x) : ctx.G(x)))
      const r = walkAt(pts, t0, t1, ctx.s.t, accel)
      const H = fig.height || 1.8
      const per = stride ?? Math.max(0.5, H * 0.62) // metres per stride cycle (two steps)
      let facing = r.facing
      if (r.u <= 0 && face0 != null) facing = typeof face0 === 'number' ? face0 : faceTo(pts[0], ctx.P(face0))
      if (r.u >= 1 && face1 != null) {
        const f1 = typeof face1 === 'number' ? face1 : faceTo(pts[pts.length - 1], ctx.P(face1))
        facing = lerpAngle(r.facing, f1, E.inOut(phase(ctx.s.t, t1, t1 + 0.4)))
      }
      ctx.set(fig, { pos: r.pos, facing, walk: r.moving ? r.d / per : null, ...rest })
      return { ...r, facing }
    },
    // Multi-leg blocking: legs = [{ t0, t1, path, face1? }, ...] in time
    // order. Before the first leg the figure stands at its start; between legs
    // at the previous leg's end. Returns the walk() result of the leg in force.
    track(fig, legs, o = {}) {
      const t = ctx.s.t
      let i = 0
      for (let j = 0; j < legs.length; j++) if (t >= legs[j].t0) i = j
      const L = legs[i]
      return ctx.walk(fig, L.path, L.t0, L.t1, { ...o, face1: L.face1 ?? o.face1, face0: L.face0 ?? o.face0 })
    },

    // ------------------------------------------------------------ lifts (system calls)
    // the cage position 0 (top) .. 1 (bottom) for a ride over [t0, t1]: the
    // doors take `door` s at each end, the cage moves in between
    liftU(t0, t1, dir = 'down', door = 0.35) {
      const u = E.inOut(phase(ctx.s.t, t0 + door, t1 - door))
      return dir === 'down' ? u : 1 - u
    },
    // the gate on the cage's lane side, 0 shut .. 1 open, for a ride over
    // [t0, t1]: open at the start (boarding) and at the end (arriving)
    liftDoor(t0, t1, door = 0.35) {
      const t = ctx.s.t
      if (t < t0 - door || t > t1 + door) return 0
      const open = (a) => 1 - E.inOut(Math.abs(t - a) / door)
      return Math.max(open(t0), open(t1))
    },
    // Ride lift n over [t0, t1] ('down' or 'up'), moving the cage and the
    // rider together. Outside [t0, t1] it does nothing (stage the rider
    // yourself; RIDER(n, u) is the same spot). The cage's south door is a
    // solid panel 1.75 m high, so by default the rider stands by the EAST
    // side bars turned east-south-east: shoot rides from the east-south-east
    // (camera ~8 m off, a little above) to see them. Returns { u, pos, door }
    // or null.
    ride(fig, n, t0, t1, dir = 'down', o = {}) {
      if (typeof fig === 'string') fig = cast.get(fig)
      const t = ctx.s.t
      if (t < t0 || t > t1) return null
      const L = city.lift(n)
      const u = ctx.liftU(t0, t1, dir)
      L.set(u)
      const { off = RIDE_OFF, facing = RIDE_FACE, ...rest } = o
      const pos = L.cagePos(u).add(v3(off[0], 0.1 + off[1], off[2]))
      ctx.set(fig, { pos, facing, ...rest })
      return { u, pos, door: ctx.liftDoor(t0, t1) }
    },
    // where a rider stands in lift n's cage at u (0 top .. 1 bottom)
    rider(n, u) {
      return city.lift(n).cagePos(u).add(v3(RIDE_OFF[0], 0.1 + RIDE_OFF[1], RIDE_OFF[2]))
    },
    // just move a cage (no rider), e.g. the empty cage coming back up
    cage(n, u) {
      city.lift(n).set(u)
      return city.lift(n).cagePos(u)
    },

    // ------------------------------------------------------------ errands (commands are processes)
    // The mini-Dee cycle as one call (DESIGN staging rules): the fork puff
    // beside `from`, the exec shimmer and the program stencilled on the hat,
    // the walk to the lift, the ride down (an operator stamps the papers at
    // the bottom), the ride back up with the ticket, the walk back, the
    // ticket handed over and the reap puff.
    //   errand(key, { from, program, lift, t0, t1, root = false, ticket,
    //                 path, back, operator = true, times, side = 0.7 })
    // from: the parent figure (Dee; Tracy for a command run under strace).
    // path: points from the fork spot to the lift top (default straight to
    //   lift.N.top); back: the way home (default the path reversed).
    // times: override any phase as absolute [start, end] pairs:
    //   { fork, exec, out, down, bottom, up, back, reap }.
    // Returns { mini, phase, times, handed (bool: the parent has the ticket),
    //   pos } — stage the parent's own pose/ticket from `handed`.
    errand(key, spec) {
      return errand(ctx, key, spec)
    },

    // ------------------------------------------------------------ props
    // A scene-local prop made once by make(ctx) (an Object3D, or an object
    // with .root) and reused by key; it is visible only on frames that call
    // prop(key, ...) — so a prop never leaks into another scene. Prefix keys
    // with the scene id: 'cold_open.pages'.
    prop(key, make) {
      let p = props.get(key)
      if (!p) {
        const obj = make(ctx)
        const o = obj.root || obj
        propsRoot.add(o)
        p = { obj, touched: false }
        props.set(key, p)
      }
      p.touched = true
      const o = p.obj.root || p.obj
      if (o.isObject3D) o.visible = true
      return p.obj
    },
    // a halftone dot burst at a world point, u 0..1 (0 and 1 hide it)
    puff(key, at, u, { r = 0.8, n = 36, rise = 0.6, inks = null, seed = 0 } = {}) {
      const d = ctx.prop(`puff:${key}`, () => {
        // inks may be hex strings or THREE.Colors (a string tint is NaN in
        // the shader, which bloom spreads into a black frame)
        const dots = new Dots(n, inks ? inks.map((c) => (c?.isColor ? c : new THREE.Color(c))) : undefined, seed + 3.3)
        dots.root = dots.mesh
        return dots
      })
      const c = ctx.P(at)
      if (!(u > 0 && u < 1)) {
        // untouch it too, or finish() would show last frame's dots again
        d.set(null)
        props.get(`puff:${key}`).touched = false
        return d
      }
      d.set((i, p) => {
        const a = hash(i * 1.7 + seed) * Math.PI * 2
        const up = hash(i * 2.9 + 1.1 + seed) * 1.4 - 0.3
        const rr = r * (0.2 + 0.8 * Math.pow(u, 0.55)) * (0.4 + hash(i * 5.3 + seed) * 0.6)
        p.x = c.x + Math.cos(a) * rr
        p.z = c.z + Math.sin(a) * rr
        p.y = c.y + up * rr * 0.7 + u * rise
        p.s = r * 0.09 * (0.4 + hash(i * 3.7 + seed) * 0.9) * Math.pow(1 - u, 0.8) * Math.min(1, u * 8)
      })
      return d
    },
    // a paper card in the world: a cream (or given) plane with text. at:
    // point; face: radians about Y, or 'cam' to face the camera; tilt: pitch.
    // Returns the mesh (scale/opacity are yours).
    paper(key, { at, text = '', ink = PAL.navy, bg = PAL.white, w = 0.5, h = 0.32, face = 'cam', tilt = 0, roll = 0, opacity = 1 } = {}) {
      const m = ctx.prop(`paper:${key}`, () => {
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, transparent: true, toneMapped: false }))
        mesh.renderOrder = 3
        return mesh
      })
      const tex = paperTex(text, ink, bg)
      if (m.material.map !== tex) {
        m.material.map = tex
        m.material.needsUpdate = true
      }
      m.material.opacity = opacity
      m.position.copy(ctx.P(at))
      m.scale.set(w, h, 1)
      if (face === 'cam') billboards.push([m, roll])
      else {
        m.rotation.set(tilt, face, roll, 'YXZ')
      }
      return m
    },
    // a telegram / paper flying from a to b along an arc, u 0..1 (hidden
    // outside it). spin: turns while flying.
    fly(key, a, b, u, { arc = 1.2, spin = 1, ...paperOpts } = {}) {
      if (!(u > 0 && u < 1)) return null
      const A = ctx.P(a)
      const B = ctx.P(b)
      const p = A.clone().lerp(B, u)
      p.y += Math.sin(Math.PI * u) * arc
      return ctx.paper(key, { at: p, roll: spin * u * Math.PI * 2, ...paperOpts })
    },
    // A string (a file descriptor, a wire): a tube along a Catmull-Rom curve
    // through pts, revealed from its first point by `reveal` 0..1 (a
    // draw-range reveal: it prints in along its length). The tube is rebuilt
    // only when the points change.
    string(key, pts, reveal = 1, { r = 0.045, color = PAL.pink, segs = 160, radial = 5 } = {}) {
      const P = pts.map((x) => ctx.P(x))
      const s = ctx.prop(`string:${key}`, () => {
        const mesh = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color, toneMapped: false }))
        mesh.frustumCulled = false
        mesh.userData.sig = ''
        return mesh
      })
      const sig = P.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)},${p.z.toFixed(2)}`).join(';') + `|${r}|${segs}`
      if (s.userData.sig !== sig) {
        s.geometry.dispose()
        const curve = new THREE.CatmullRomCurve3(P, false, 'centripetal')
        s.geometry = new THREE.TubeGeometry(curve, segs, r, radial, false)
        s.userData.sig = sig
        s.userData.per = radial * 6
        s.userData.segs = segs
      }
      s.material.color.set(color)
      const n = Math.round(clamp01(reveal) * s.userData.segs) * s.userData.per
      s.geometry.setDrawRange(0, n)
      s.visible = n > 0
      return s
    },
    // A paper tape: a flat strip along a smooth curve through pts, printed
    // with a handwriting line that scrolls by `flow` metres (Gabby's diary
    // ribbon at film scale, a pneumatic line's slip). Unlit, so it reads at
    // night. reveal 0..1 grows it from the first point.
    tape(key, pts, { width = 0.22, color = PAL.pinkPale, ink = PAL.navy, flow = 0, n = 120, reveal = 1, repeat = 0.7 } = {}) {
      const P = pts.map((x) => ctx.P(x))
      const r = ctx.prop(`tape:${key}`, () => {
        const mat = new THREE.MeshBasicMaterial({ map: tapeTex(color, ink), side: THREE.DoubleSide, toneMapped: false })
        const rb = new Ribbon(n, width, mat)
        rb.root = rb.mesh
        rb.curve = new THREE.CatmullRomCurve3([v3(0, 0, 0), v3(0, 0, 1)], false, 'centripetal')
        rb.pts = Array.from({ length: n }, () => v3(0, 0, 0))
        return rb
      })
      r.w = width
      r.curve.points = P
      const R = clamp01(reveal)
      for (let i = 0; i < n; i++) r.curve.getPoint((i / (n - 1)) * R, r.pts[i])
      r.set(R > 0 ? r.pts : null, 1 / repeat, -flow / repeat)
      return r
    },
    // A file-descriptor string: from a figure's keyring tag down the cliff
    // (on the shaft of lift `via`, default 0 — the read lift), through
    // turnstile i in VFS Plaza, to an Inode Yard house's door. reveal 0..1.
    fdString(key, { fig, tag = 'tag3', turnstile = 0, house, via = 0, reveal = 1, color = PAL.pink, r = 0.05 }) {
      const a = fig.point(tag)
      const ts = city.turnstile(turnstile).add(v3(0, 1.0, 0))
      const cx = city.lift(via).x + 0.9
      const route = city.route(a, ts, cx)
      const door = city.house(house).door.clone().add(v3(0, 1.2, 0))
      const mid = ts.clone().lerp(door, 0.5)
      mid.y += 1.5
      return ctx.string(key, [...route, mid, door], reveal, { color, r })
    },
  }
  return ctx
}

// the rider's spot in a cage: by the east side bars, turned east-south-east
export const RIDE_OFF = [0.62, 0, 0.15]
export const RIDE_FACE = 1.2

// ================================================================ walking
// position along a polyline at time t for an even walk over [t0, t1] with
// `accel` seconds of speed-up and slow-down
function walkAt(pts, t0, t1, t, accel) {
  const seg = []
  let len = 0
  for (let i = 1; i < pts.length; i++) {
    const d = pts[i].distanceTo(pts[i - 1])
    seg.push(d)
    len += d
  }
  const T = Math.max(1e-3, t1 - t0)
  const a = Math.min(accel, T / 2)
  // distance(t) for a trapezoidal speed profile: v ramps over a at each end
  const vmax = len / Math.max(1e-3, T - a)
  const x = Math.max(0, Math.min(T, t - t0))
  let d
  if (a <= 0) d = vmax * x
  else if (x < a) d = (vmax * x * x) / (2 * a)
  else if (x > T - a) d = len - (vmax * (T - x) * (T - x)) / (2 * a)
  else d = (vmax * a) / 2 + vmax * (x - a)
  d = Math.max(0, Math.min(len, d))
  // locate
  let acc = 0
  let i = 0
  while (i < seg.length - 1 && acc + seg[i] < d) acc += seg[i++]
  const A = pts[i]
  const B = pts[Math.min(pts.length - 1, i + 1)]
  const f = seg[i] > 0 ? (d - acc) / seg[i] : 0
  const pos = A.clone().lerp(B, f)
  // facing: along the leg, eased into the next leg near the corner
  let facing = faceTo(A, B)
  if (i + 2 < pts.length && seg[i] - (d - acc) < 0.6) facing = lerpAngle(facing, faceTo(B, pts[i + 2]), 1 - (seg[i] - (d - acc)) / 0.6)
  if (seg.length === 0) facing = 0
  const u = len > 0 ? d / len : t >= t1 ? 1 : 0
  return { pos, facing, u: t >= t1 ? 1 : t <= t0 ? 0 : u, moving: t > t0 && t < t1 && len > 0.01, d, len }
}

// ================================================================ errands
function errand(ctx, key, spec) {
  const { city } = ctx
  const { from, program, lift: n, t0, t1, root = false, ticket = '0', operator = true, side = 0.75, times = {}, scale = 1, onward = null } = spec
  const mini = ctx.extra('mini', key)
  const L = city.lift(n)
  const t = ctx.s.t
  // the fork spot: beside the parent, a little in front
  const f = from.root.rotation.y
  const fw = v3(Math.sin(f), 0, Math.cos(f))
  const rt = v3(fw.z, 0, -fw.x) // the parent's right
  const home = from.root.position.clone().addScaledVector(rt, -side).addScaledVector(fw, 0.55)
  home.y = from.root.position.y
  const top = L.top.clone()
  const path = (spec.path || [top]).map((x) => ctx.P(x))
  const out = [home, ...path]
  const backPath = spec.back ? [ctx.P(spec.back[0]), ...spec.back.slice(1).map((x) => ctx.P(x)), home] : [...out].reverse()
  let dist = 0
  for (let i = 1; i < out.length; i++) dist += out[i].distanceTo(out[i - 1])
  // ---- the phase plan
  const total = t1 - t0
  const fixed = 0.5 + 0.5 + 0.55 // fork, exec, reap
  const rem = Math.max(0.5, total - fixed)
  const w = Math.min(dist / 2.8, rem * 0.2)
  const r = (rem - 2 * w) * 0.36
  const b = rem - 2 * w - 2 * r
  let c = t0
  const T = {}
  const span = (name, d) => {
    T[name] = times[name] || [c, c + d]
    c = T[name][1]
  }
  span('fork', 0.5)
  span('exec', 0.5)
  span('out', w)
  span('down', r)
  span('bottom', b)
  span('up', r)
  span('back', w)
  span('reap', 0.55)
  const inT = (name) => t >= T[name][0] && t < T[name][1]
  const pu = (name) => phase(t, T[name][0], T[name][1])
  const res = { mini, phase: 'before', times: T, handed: false, pos: null }
  if (t < T.fork[0] || t >= T.reap[1]) {
    res.phase = t < T.fork[0] ? 'before' : 'done'
    res.handed = t >= T.reap[0]
    return res
  }
  mini.exec(t >= lerp(T.exec[0], T.exec[1], 0.5) ? program : null)
  const base = { root, scale, look: null }
  const tk = (txt) => ({ text: txt, ink: String(txt).trim().startsWith('-') ? PAL.pink : PAL.navy })
  if (inT('fork')) {
    const u = pu('fork')
    res.phase = 'fork'
    ctx.set(mini, { ...base, pos: home, facing: f, scale: scale * (0.35 + 0.65 * E.back(u)), puff: Math.min(0.99, 0.1 + u * 0.9), emote: 'surprised' })
  } else if (inT('exec')) {
    res.phase = 'exec'
    ctx.set(mini, { ...base, pos: home, facing: f, shimmer: Math.max(0.01, Math.min(0.99, pu('exec'))), emote: 'determined' })
  } else if (inT('out')) {
    res.phase = 'out'
    ctx.walk(mini, out, T.out[0], T.out[1], { ...base, keepY: true, emote: 'determined', accel: 0.15 })
  } else if (inT('down')) {
    res.phase = 'down'
    ctx.ride(mini, n, T.down[0], T.down[1], 'down', { ...base, emote: 'neutral' })
  } else if (inT('bottom')) {
    res.phase = 'bottom'
    L.set(1)
    const u = pu('bottom')
    const bottom = ctx.rider(n, 1)
    // step out to the operator and back in
    const step = E.bump(phase(u, 0.1, 0.9))
    const p = bottom.clone().add(v3(0.4 * step, 0, 1.8 * step))
    ctx.set(mini, { ...base, pos: p, facing: step > 0.05 ? (u < 0.5 ? 0.5 : Math.PI - 0.3) : RIDE_FACE, pose: u > 0.55 ? 'offer' : 'idle', ticket: u > 0.55 ? tk(ticket) : null, emote: 'neutral' })
  } else if (inT('up')) {
    res.phase = 'up'
    ctx.ride(mini, n, T.up[0], T.up[1], 'up', { ...base, ticket: tk(ticket), pose: 'raise' })
  } else if (inT('back')) {
    res.phase = 'back'
    ctx.walk(mini, backPath, T.back[0], T.back[1], { ...base, keepY: true, ticket: tk(ticket), pose: { offer: 0.6 }, accel: 0.15, emote: 'happy' })
  } else {
    res.phase = 'reap'
    res.handed = true
    const u = pu('reap')
    ctx.set(mini, { ...base, pos: home, facing: f + Math.PI, scale: scale * (1 - 0.7 * E.in(u)), puff: Math.max(0.01, Math.min(0.99, u)), emote: 'happy' })
  }
  // the operator at the foot of the lift, stamping the papers
  if (operator && t >= T.down[0] && t < T.up[1]) {
    const op = ctx.extra('operator', `lift${n}`)
    const st = inT('bottom') ? E.bump(phase(pu('bottom'), 0.3, 0.6)) : 0
    ctx.stand(op, `operator.${n}`, Math.PI * 0.85, { pose: st > 0 ? 'stamp' : 'idle', stamp: st })
  }
  res.pos = mini.root.position.clone()
  return res
}

// ================================================================ paper text
function tapeTex(color, ink) {
  return cachedText(`kittape|${color}|${ink}`, () => {
    const c = document.createElement('canvas')
    c.width = 256
    c.height = 48
    const g = c.getContext('2d')
    g.fillStyle = color
    g.fillRect(0, 0, 256, 48)
    g.strokeStyle = ink
    g.lineWidth = 3.5
    g.beginPath()
    for (let x = 10; x < 246; x += 2) {
      const y = 24 + Math.sin(x * 0.42) * 7 * (Math.sin(x * 0.047 + 1) > -0.5 ? 1 : 0.15)
      x === 10 ? g.moveTo(x, y) : g.lineTo(x, y)
    }
    g.stroke()
    g.fillStyle = ink
    g.fillRect(0, 0, 256, 3)
    g.fillRect(0, 45, 256, 3)
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.wrapS = THREE.RepeatWrapping
    t.anisotropy = 4
    return t
  })
}

function paperTex(text, ink, bg) {
  return cachedText(`kitpaper|${text}|${ink}|${bg}`, () => {
    const lines = String(text).split('\n')
    const c = document.createElement('canvas')
    c.width = 256
    c.height = 160
    const g = c.getContext('2d')
    g.fillStyle = bg
    g.fillRect(0, 0, 256, 160)
    g.strokeStyle = PAL.navy
    g.lineWidth = 5
    g.strokeRect(6, 6, 244, 148)
    g.fillStyle = ink
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    let size = lines.length > 1 ? 42 : 60
    g.font = `800 ${size}px "Courier New", ui-monospace, monospace`
    while (Math.max(...lines.map((l) => g.measureText(l).width)) > 224 && size > 14) {
      size -= 4
      g.font = `800 ${size}px "Courier New", ui-monospace, monospace`
    }
    lines.forEach((l, i) => g.fillText(l, 128, 80 + (i - (lines.length - 1) / 2) * size * 1.05))
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    return t
  })
}
