// Cameras: named shots computed from the set layout (puppet.info), cuts,
// eased moves, push / orbit / crash zoom, seeded handheld, impact kicks, and
// the split-screen and picture-in-picture layouts. Pure in t.
import * as THREE from 'three'
import { ease, fbm1, noise1, hash2, resolveTime, clamp, lerp, smooth } from './timeline.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const DEG = Math.PI / 180

/**
 * A framing is aspect-independent: look at `target` from direction `dir`
 * (unit, target → camera), far enough that a w × h (world mm) region fits.
 * `dist` overrides the fit (over-the-shoulder shots sit at a fixed spot).
 */
function framing(target, dir, w, h, fov = 30, dist = null) {
  return { target, dir: dir.clone().normalize(), w, h, fov, dist, roll: 0 }
}
const fromAngles = (az, el) => V(Math.sin(az * DEG) * Math.cos(el * DEG), Math.sin(el * DEG), Math.cos(az * DEG) * Math.cos(el * DEG))

/** build the named shots from the layout (rest-pose world measurements) */
export function buildShots(L) {
  const d = L.ding, y = L.yi
  const S = {}
  const mid = d.face.clone().lerp(y.face, 0.5)
  const span = Math.abs(y.extentR - d.extentL)
  const tall = Math.max(d.H + d.base.y, y.H + y.base.y)
  const wideT = V((d.extentL + y.extentR) / 2, tall * 0.5, mid.z)
  wideT.y = tall * 0.47
  S.wide = framing(wideT, fromAngles(0, 6), span * 1.5, tall * 1.55, 30)
  S['wide-high'] = framing(wideT.clone().setY(tall * 0.42), fromAngles(-12, 26), span * 1.55, tall * 1.5, 32)
  S['wide-low'] = framing(wideT.clone().setY(tall * 0.62), fromAngles(8, -6), span * 1.25, tall * 1.2, 38)
  S['two-shot'] = framing(V(mid.x, mid.y - 30, mid.z), fromAngles(0, 4), span * 1.1, tall * 0.85, 30)
  for (const [id, p, o] of [['ding', d, y], ['yi', y, d]]) {
    const face = p.face
    const az = p.yaw / DEG * 0.55 // look at the face, a little from the side it is turned to
    S[`mcu-${id}`] = framing(V(face.x, p.base.y + p.H * 0.6, face.z), fromAngles(az, 4), p.H * 0.95, p.H * 0.82, 28)
    S[`cu-${id}`] = framing(V(face.x, face.y + p.faceH * 0.08, face.z), fromAngles(az, 3), p.faceW * 2.0, p.faceH * 1.9, 26)
    S[`ecu-${id}`] = framing(V(face.x, p.eye.y, face.z), fromAngles(az, 2), p.faceW * 1.0, p.faceH * 0.55, 24)
    S[`low-${id}`] = framing(V(face.x, p.base.y + p.H * 0.55, face.z), fromAngles(az * 0.6, -16), p.H * 1.3, p.H * 1.35, 40)
    S[`profile-${id}`] = framing(V(face.x, p.base.y + p.H * 0.55, p.base.z), fromAngles(p.yaw / DEG + (id === 'ding' ? -78 : 78), 3), p.D * 1.8, p.H * 1.05, 30)
    // over the shoulder of the OTHER host, onto this one
    const over = o.base.clone().setY(o.base.y + o.H * 0.82)
    const side = Math.sign(o.base.x - p.base.x)
    const cam = over.clone().add(V(side * o.W * 0.55, o.H * 0.12, o.D * 0.9 + p.H * 0.6))
    const dir = cam.clone().sub(face)
    S[`ots-${id}`] = framing(V(face.x, face.y, face.z), dir, p.H * 0.9, p.H * 0.8, 32, dir.length())
  }
  // extra cast members (yue …): singles, over DING's shoulder onto them, and a three-shot
  for (const id of L.extras || []) {
    const p = L[id]
    const o = Math.abs(d.base.x - L[id].base.x) < Math.abs(y.base.x - L[id].base.x) ? d : y // the nearer host's shoulder
    const face = p.face
    S[`mcu-${id}`] = framing(V(face.x, p.base.y + p.H * 0.62, face.z), fromAngles(0, 4), p.H * 0.95, p.H * 0.8, 28)
    S[`cu-${id}`] = framing(V(face.x, face.y, face.z), fromAngles(0, 3), p.faceW * 2.0, p.faceH * 2.2, 26)
    S[`ecu-${id}`] = framing(V(face.x, p.eye.y, face.z), fromAngles(0, 2), p.faceW * 1.2, p.faceH * 0.8, 24)
    S[`low-${id}`] = framing(V(face.x, p.base.y + p.H * 0.55, face.z), fromAngles(0, -16), p.H * 1.3, p.H * 1.35, 40)
    S[`profile-${id}`] = framing(V(face.x, p.base.y + p.H * 0.55, p.base.z), fromAngles(78, 3), p.D * 1.8 + p.W, p.H * 1.05, 30)
    const over = o.base.clone().setY(o.base.y + o.H * 0.82)
    const side = Math.sign(o.base.x - p.base.x) || -1
    const cam = over.clone().add(V(side * o.W * 0.45, o.H * 0.1, o.D * 0.9 + p.H * 0.9))
    const dir = cam.clone().sub(face)
    S[`ots-${id}`] = framing(V(face.x, face.y, face.z), dir, p.H * 0.9, p.H * 0.8, 32, dir.length())
    if (id === 'yue') S.axe = S['mcu-yue']
  }
  if (L.extras?.length) {
    // all hosts: wide enough for everyone, tight enough that the third face still acts
    const ids = ['ding', 'yi', ...L.extras]
    const xs = ids.flatMap((k) => [L[k].extentL, L[k].extentR])
    const x0 = Math.min(...xs), x1 = Math.max(...xs)
    const top = Math.max(...ids.map((k) => L[k].base.y + L[k].H))
    const z = Math.max(...ids.map((k) => L[k].face.z))
    S['three-shot'] = framing(V((x0 + x1) / 2, top * 0.52, z), fromAngles(0, 5), (x1 - x0) * 1.2, top * 1.08, 30)
  }
  return S
}

export const SHOT_DOCS = {
  wide: 'both hosts, the whole set',
  'wide-high': 'establishing, from above and a little left',
  'wide-low': 'both hosts from table height, monumental',
  'two-shot': 'both faces, tighter',
  'mcu-<who>': 'medium close-up: most of the vessel',
  'cu-<who>': 'close-up: the mask',
  'ecu-<who>': 'extreme close-up: the eyes',
  'low-<who>': 'low hero angle, wide lens',
  'profile-<who>': 'from the side',
  'ots-<who>': "over the other host's shoulder onto <who>",
}

/** like lerpFraming but extrapolates past b for k > 1 (overshoot) */
function lerpFramingX(a, b, k) {
  if (k <= 0) return a
  const A = a._da ? { ...a, dist: null } : a
  return {
    target: A.target.clone().lerp(b.target, k),
    dir: A.dir.clone().lerp(b.dir, k).normalize(),
    w: lerp(A.w, b.w, k),
    h: lerp(A.h, b.h, k),
    fov: lerp(A.fov, b.fov, k),
    dist: A.dist != null && b.dist != null ? lerp(A.dist, b.dist, k) : null,
    roll: lerp(A.roll || 0, b.roll || 0, k),
  }
}

function lerpFraming(a, b, k) {
  if (k <= 0) return a
  if (k >= 1) return b
  const dir = a.dir.clone().lerp(b.dir, k).normalize()
  return {
    target: a.target.clone().lerp(b.target, k),
    dir,
    w: lerp(a.w, b.w, k),
    h: lerp(a.h, b.h, k),
    fov: lerp(a.fov, b.fov, k),
    dist: a.dist != null && b.dist != null ? lerp(a.dist, b.dist, k) : null,
    roll: lerp(a.roll || 0, b.roll || 0, k),
    _da: a,
    _db: b,
    _k: k,
  }
}

/** camera pose from a framing for a viewport aspect */
function solve(f, aspect) {
  if (f._da && f.dist == null) {
    // mixed: interpolate the solved distances so moves stay smooth
    const A = solve(f._da, aspect), B = solve(f._db, aspect)
    const dist = lerp(A.dist, B.dist, f._k)
    return finish(f, dist)
  }
  const tv = Math.tan((f.fov * DEG) / 2)
  const dist = f.dist ?? Math.max(f.h / 2 / tv, f.w / 2 / (tv * aspect))
  return finish(f, dist)
}
function finish(f, dist) {
  return { pos: f.target.clone().addScaledVector(f.dir, dist), target: f.target.clone(), fov: f.fov, roll: f.roll || 0, dist }
}

/** pull a solved camera toward its target until it is inside box (target assumed inside) */
function keepInside(pose, box) {
  if (box.containsPoint(pose.pos)) return
  const dir = pose.pos.clone().sub(pose.target)
  let lo = 0, hi = 1
  for (let i = 0; i < 24; i++) {
    const m = (lo + hi) / 2
    if (box.containsPoint(pose.target.clone().addScaledVector(dir, m))) lo = m
    else hi = m
  }
  pose.pos.copy(pose.target).addScaledVector(dir, lo)
  pose.dist *= lo
}

export class Cameraman {
  constructor(layout, direction, lines, impacts, seed = 1, setInfo = null) {
    this.L = layout
    this.shots = buildShots(layout)
    this._std = { ...this.shots }
    // a set may add named shots or re-aim standard ones: { name: { target, azimuth, elevation, w, h, fov, dist } | 'other-shot' }
    this._setShotNames = new Set(Object.keys(setInfo?.shots || {}))
    this._home = layout
    // set shots may carry follow / relativeTo: "<who>" (+ lag): they ride along with that host
    this._shotMeta = {}
    for (const [name, spec] of Object.entries(setInfo?.shots || {})) if (spec && typeof spec === 'object' && (spec.follow || spec.relativeTo)) this._shotMeta[name] = { who: spec.follow || spec.relativeTo, lag: spec.lag ?? (spec.follow ? 0.35 : 0) }
    for (const [name, spec] of Object.entries(setInfo?.shots || {})) this.shots[name] = typeof spec === 'string' ? this.shots[spec] : this.framingNamed(spec)
    // and a camera safe volume: the camera is pulled in along its line of sight until it is inside
    this.safe = setInfo?.safe ? new THREE.Box3(V(...setInfo.safe.min), V(...setInfo.safe.max)) : null
    this.seed = seed
    this.impacts = impacts
    this.handheld = direction.style?.handheld ?? 0.15
    this.cameraStep = direction.style?.cameraStep ?? null
    const rt = (arr) => arr?.map((w) => ({ ...w, t: resolveTime(w.t ?? 0, lines) })).sort((a, b) => a.t - b.t)
    const list = (direction.shots || [{ t: 0, shot: 'wide' }]).map((s) => ({ ...s, t: resolveTime(s.t ?? 0, lines), ...(s.rolls ? { rolls: rt(s.rolls) } : {}), ...(s.whips ? { whips: rt(s.whips) } : {}), ...(s.punch ? { punch: rt(s.punch) } : {}), ...(s.hunt ? { hunt: rt(s.hunt) } : {}) }))
    list.sort((a, b) => a.t - b.t)
    if (!list.length || list[0].t > 0) list.unshift({ t: 0, shot: 'wide' })
    this.list = list
    this.warnings = []
    for (const s of list) for (const k of [s.shot, s.to, s.left, s.right, s.inset]) if (k && typeof k === 'string' && !this.shots[k]) this.warnings.push(`unknown shot "${k}"`)
  }

  /** shots at named marks: `door` (the mark itself) and `<id>-door` (that host at the door) — added by the engine */
  addMarkShots(marks, L) {
    const m = marks?.door
    if (!m) return
    const pt = Array.isArray(m) ? { x: m[0], z: m[1], y: 0 } : m
    const h = Math.max(...['ding', 'yi', ...(L.extras || [])].map((k) => L[k].H))
    // a set's own shots of the same name win
    const put = (k, f) => {
      if (!this._setShotNames.has(k)) this.shots[k] = f
    }
    put('door', framing(V(pt.x, (pt.y ?? 0) + h * 0.55, pt.z), fromAngles(-14, 5), h * 1.4, h * 1.25, 30))
    for (const id of L.extras || []) {
      const p = L[id]
      put(`${id}-door`, framing(V(pt.x, (pt.y ?? 0) + p.H * 0.6, pt.z), fromAngles(-10, 4), p.H * 1.0, p.H * 0.9, 28))
      if (id === 'yue') put('axe-door', this.shots['yue-door'])
    }
    this._markShots = Object.fromEntries(Object.entries(this.shots).filter(([k]) => (k === 'door' || k.endsWith('-door')) && !this._setShotNames.has(k)))
    this.warnings = this.warnings.filter((w) => !/unknown shot "(.*)"/.test(w) || !this.shots[/unknown shot "(.*)"/.exec(w)[1]])
  }

  /** rebuild the named shots for a new layout (blocking: the hosts move) */
  useLayout(L) {
    this.L = L
    const extra = {}
    for (const [k, v] of Object.entries(this.shots)) if (!(k in this._std)) extra[k] = v
    this.shots = { ...buildShots(L), ...extra, ...(this._markShots || {}) }
  }

  /** follow lag (s) of the shot at t — 0 unless it says `follow` */
  lagAt(t) {
    const s = this.list[this._indexAt(t)]
    return s.follow ? s.lag ?? 0.35 : 0
  }

  framingNamed(name) {
    if (name && typeof name === 'object') {
      // ad-hoc: { target:[x,y,z], azimuth, elevation, w, h, fov } in world mm
      return framing(V(...name.target), fromAngles(name.azimuth ?? 0, name.elevation ?? 5), name.w ?? 1000, name.h ?? 800, name.fov ?? 30, name.dist ?? null)
    }
    return this.shots[name] || this.shots.wide
  }

  /** the framing of shot entry i at time t (moves, push, orbit, crash) — `which` selects main/left/right/inset */
  _framingOf(i, t, which = 'shot') {
    const s = this.list[i]
    const next = this.list[i + 1]
    const end = next ? next.t : s.t + 10
    const T = Math.max(0.001, (s.dur ?? end - s.t))
    const u = clamp((t - s.t) / T)
    const pick = which === 'shot' ? s.shot : s[which] ?? (which === 'left' ? 'mcu-ding' : which === 'right' ? 'mcu-yi' : 'cu-yi')
    let f = this.framingNamed(pick)
    if (which === 'shot' && s.to) f = lerpFraming(f, this.framingNamed(s.to), ease(s.ease || 'inOut', u))
    f = { ...f, target: f.target.clone(), dir: f.dir.clone() }
    const k = ease(s.ease || 'inOut', u)
    if (which === 'shot' || s.moveAll) {
      if (s.push) {
        f.w *= 1 - s.push * k
        f.h *= 1 - s.push * k
        if (f.dist != null) f.dist *= 1 - s.push * k
      }
      if (s.orbit) f.dir.applyAxisAngle(V(0, 1, 0), s.orbit * DEG * k)
      if (s.pan) f.target.add(V(s.pan * k, 0, 0))
      if (s.rise) f.target.add(V(0, s.rise * k, 0))
      if (s.crash) {
        const c = smooth(clamp((t - s.t) / (s.crashDur ?? 0.3)))
        const m = 1 + (s.crash === true ? 1.6 : s.crash) * (1 - ease('out', c))
        f.w *= m
        f.h *= m
        if (f.dist != null) f.dist *= m
      }
      if (s.roll) f.roll = s.roll
      if (s.rollTo != null || s.rolls) {
        // an eased roll within the shot: from `roll` (or 0) to `rollTo` over the shot, and/or keyed `rolls`
        let r = s.roll ?? 0
        if (s.rollTo != null) r = lerp(r, s.rollTo, k)
        for (const rk of s.rolls || []) {
          if (t < rk.t) break
          r = lerp(r, rk.to, rk.dur ? ease(rk.ease || 'inOut', (t - rk.t) / rk.dur) : 1)
        }
        f.roll = r
      }
      const meta = typeof pick === 'string' ? this._shotMeta[pick] : pick && typeof pick === 'object' && pick.relativeTo ? { who: pick.relativeTo, lag: pick.lag ?? 0 } : null
      if (this.track && (meta || (s.follow && typeof pick === 'string' && (this._setShotNames.has(pick) || this._markShots?.[pick])))) {
        // a set shot (authored with the hosts at home) moves with the host's displacement from home
        const who = s.follow || meta.who, lag = s.follow ? s.lag ?? 0.35 : meta.lag
        const home = this._home[who]?.base
        if (home) f.target.add(this.track(who, t - lag).sub(home))
      } else if (s.follow && typeof s.shot === 'object' && this.track) {
        // an ad hoc framing rides along with the host it follows
        const d = this.track(s.follow, t - (s.lag ?? 0.35)).sub(this.track(s.follow, s.t))
        f.target.add(d)
      }
      // news camera: late whips to a new subject (with overshoot), zoom punches
      for (const w of s.whips || []) {
        if (t < w.t) break
        const u = clamp((t - w.t) / (w.dur ?? 0.35))
        const c = 1.9 * ((w.overshoot ?? 0.12) / 0.1)
        const k = 1 + (c + 1) * (u - 1) ** 3 + c * (u - 1) ** 2
        f = lerpFramingX(f, this.framingNamed(w.to), k)
      }
      for (const p of s.punch || []) {
        const u = (t - p.t) / (p.dur ?? 0.3)
        if (u <= 0) continue
        const m = 1 - (p.amount ?? 0.25) * (p.hold ? ease('out', clamp(u * 2)) : Math.sin(Math.PI * clamp(u)) ** 0.6)
        f.w *= m
        f.h *= m
        if (f.dist != null) f.dist *= m
      }
    }
    return f
  }

  /** focus hunt: blur (px at 720p) and a little breathing of the framing */
  huntAt(t) {
    const s = this.list[this._indexAt(t)]
    let b = 0
    for (const h of s.hunt || []) {
      const u = (t - h.t) / (h.dur ?? 0.6)
      if (u > 0 && u < 1) b = Math.max(b, (h.amount ?? 3) * Math.abs(Math.sin(u * Math.PI * 2.5)) * (1 - u * 0.6))
    }
    return b
  }

  /** news handheld: seeded wander + jolts, intensity 0 (documentary) … 1 (panic) */
  _newsShake(t, I, key) {
    const s = this.seed * 7 + key * 131
    const a = (0.35 + 2.4 * I) * DEG
    let yaw = a * fbm1(t * (0.8 + 1.6 * I), s + 1, 4), pitch = a * 0.8 * fbm1(t * (0.9 + 1.8 * I), s + 2, 4), roll = a * 0.5 * fbm1(t * 0.7, s + 3, 3)
    // jolts: a bump every so often, decaying fast (pure: hashed per half-second slot)
    for (let k = Math.floor(t / 0.5) - 2; k <= Math.floor(t / 0.5); k++) {
      if (hash2(k, s + 9) > 0.25 + 0.5 * I) continue
      const t0 = k * 0.5 + 0.5 * hash2(k, s + 10), u = t - t0
      if (u < 0 || u > 0.6) continue
      const j = I * 1.6 * DEG * Math.exp(-9 * u) * Math.sin(u * 40)
      yaw += j * (hash2(k, s + 11) - 0.5) * 2
      pitch += j * (hash2(k, s + 12) - 0.5) * 2
    }
    return { yaw, pitch, roll }
  }

  _indexAt(t) {
    let i = 0
    while (i + 1 < this.list.length && this.list[i + 1].t <= t) i++
    return i
  }

  _shake(t, amount, key) {
    const a = amount * DEG
    const s = this.seed + key * 101
    return {
      yaw: a * 0.9 * fbm1(t * 0.9, s + 1, 3),
      pitch: a * 0.7 * fbm1(t * 1.1, s + 2, 3),
      roll: a * 0.45 * fbm1(t * 0.7, s + 3, 2),
    }
  }

  /**
   * @returns { layout: 'single'|'split'|'pip', views: [{ rect: [x,y,w,h] (0…1, origin top-left), framing, shake }] }
   */
  at(t, W, H) {
    const cs = this.list[this._indexAt(t)].step ?? this.cameraStep
    if (cs) t = Math.floor(t * cs + 1e-6) / cs
    const i = this._indexAt(t)
    const s = this.list[i]
    const layout = s.layout || 'single'
    let shake = s.shake ?? this.handheld
    let kick = 0
    for (const im of this.impacts) {
      const u = t - im.t
      if (u > 0 && u < 0.6) kick += im.A * Math.exp(-7 * u) * (im.who === 'ding' ? 1.6 : 0.9)
    }
    const kickN = { yaw: kick * 1.2 * DEG * noise1(t * 31, 5), pitch: kick * 1.6 * DEG * noise1(t * 29, 6), roll: kick * 0.6 * DEG * noise1(t * 23, 7) }
    const blendIn = (which) => {
      let f = this._framingOf(i, t, which)
      const b = s.blend ?? 0
      if (b > 0 && i > 0 && t - s.t < b) {
        const prev = this.list[i - 1]
        const pw = which === 'shot' || prev.layout === s.layout ? which : 'shot'
        f = lerpFraming(this._framingOf(i - 1, t, pw), f, ease(s.blendEase || 'inOut', (t - s.t) / b))
      }
      return f
    }
    const views = []
    if (layout === 'split') {
      const g = s.gap ?? 0.006
      views.push({ rect: [0, 0, 0.5 - g / 2, 1], framing: blendIn('left'), key: 1 })
      views.push({ rect: [0.5 + g / 2, 0, 0.5 - g / 2, 1], framing: blendIn('right'), key: 2 })
    } else {
      views.push({ rect: [0, 0, 1, 1], framing: blendIn('shot'), key: 0 })
      if (layout === 'pip') {
        const w = s.insetSize ?? 0.3, h = w // square-ish in screen terms is set below
        const hh = (w * W * 0.75) / H
        const corner = s.corner || 'top-right'
        const m = 0.03
        const x = corner.includes('left') ? m : 1 - m - w
        const y = corner.includes('top') ? m * (W / H) : 1 - m * (W / H) - hh
        views.push({ rect: [x, y, w, hh], framing: blendIn('inset'), key: 3, inset: true })
      }
    }
    const news = s.news ? (typeof s.news === 'object' ? s.news.intensity ?? 0.5 : typeof s.news === 'number' ? s.news : 0.5) : null
    for (const v of views) {
      const sh = news != null ? this._newsShake(t, news, v.key) : this._shake(t, shake * (v.inset ? 0.5 : 1), v.key)
      v.shake = { yaw: sh.yaw + kickN.yaw, pitch: sh.pitch + kickN.pitch, roll: sh.roll + kickN.roll }
      v.aspect = (v.rect[2] * W) / (v.rect[3] * H)
      v.pose = solve(v.framing, v.aspect)
      if (this.safe) keepInside(v.pose, this.safe)
    }
    return { layout, views, entry: s }
  }

  /** set a THREE.PerspectiveCamera from a solved view */
  static apply(cam, v) {
    const p = v.pose
    cam.fov = p.fov
    cam.aspect = v.aspect
    cam.position.copy(p.pos)
    cam.up.set(0, 1, 0)
    cam.lookAt(p.target)
    cam.rotateY(v.shake.yaw)
    cam.rotateX(v.shake.pitch)
    cam.rotateZ(v.shake.roll + (p.roll || 0) * DEG)
    cam.near = Math.max(5, p.dist * 0.05)
    cam.far = p.dist * 30 + 20000
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld(true)
  }
}
