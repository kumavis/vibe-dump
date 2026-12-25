// Shows machines and samples and moves their parts. A machine is moved by a few numbers from 0 to 1, see POSE.
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
export const TINT = { frame: '#DAD7CC', moving: '#1F7A8C', weights: '#E0752D', register: '#F0C24B', keys: '#C9483B', pull: '#7C8A91' }
const PAPER = '#F4EBD3', CELL = ['#DAD7CC', '#1F7A8C', '#E0752D', '#8E979C', '#BFD9DF', '#3E8EDE'], ON = new THREE.Color('#E0752D'), WIN = new THREE.Color('#FFE14D')
export const POSE = { look: 1, key: 1, shoe: 0, push1: 0, add1: 0, push2: 0, add2: 0, pick: 0 }
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, ease = u => { u = clamp(u); return u * u * (3 - 2 * u) }, mix = (a, b, u) => a + (b - a) * u
const M4 = a => new THREE.Matrix4().fromArray(a)

export class View {
  constructor(canvas, { up = .62, under = null } = {}) {
    this.under = under // a box that lies over the lower part of the picture
    this.canvas = canvas; const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.shadowMap.autoUpdate = false
    const s = this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(30, 1, 5, 9000); this.cam.up.set(0, 0, 1); this.ctl = new OrbitControls(this.cam, canvas); this.ctl.enableDamping = true; this.up = up; this.ctl.maxPolarAngle = 1.75
    s.add(new THREE.HemisphereLight('#ffffff', '#9aa5a2', 1.55)); const k = this.sun = new THREE.DirectionalLight('#fff6e6', 2.6); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); k.shadow.bias = -.0006; k.shadow.normalBias = .4; s.add(k, k.target); const f = new THREE.DirectionalLight('#cfe4ff', .7); f.position.set(-3, 4, 1.5); s.add(f)
    this.floor = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShadowMaterial({ opacity: .17 })); this.floor.receiveShadow = true; s.add(this.floor)
    this.root = new THREE.Group(); s.add(this.root); this.pose = { ...POSE }; this.explode = 0; this.dirty = true; this.ctl.addEventListener('start', () => { this.held = true }); this.ctl.addEventListener('change', () => { this.dirty = true })
    new ResizeObserver(() => this.size()).observe(canvas.parentElement); this.size()
  }
  size() { const b = this.canvas.parentElement.getBoundingClientRect(); if (!b.width || !b.height) return; this.r.setSize(b.width, b.height, false); this.w = b.width; this.h = b.height; this.cam.aspect = b.width / b.height; this.cam.updateProjectionMatrix(); if (this.box) this.frame(); this.dirty = true }
  clear() { this.held = false; this.root.traverse(o => { if (o.isMesh || o.isInstancedMesh) { o.geometry.dispose(); o.material.dispose() } }); this.root.clear(); this.items = []; this.combs = null; this.balls = null; this.m = null; this.cell = null; this.dirty = this.shadows = true }
  mat(color, o = {}) { return new THREE.MeshStandardMaterial({ color, roughness: .62, metalness: .02, flatShading: true, ...o }) }
  geo({ p, t }) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setIndex(new THREE.BufferAttribute(t, 1)); return g }
  mesh(g, m) { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; o.matrixAutoUpdate = false; this.root.add(o); return o }

  // ---------------------------------------------------------------- machines
  /** focus: names of parts to bring out; the others turn grey */
  machine(m, { focus = null, turn = [-.62, -1] } = {}) {
    this.clear(); this.m = m; this.turn = turn; const color = p => this.mat(focus && !focus.test(p.id) ? '#AEB7B4' : TINT[p.group] || '#ccc', focus && !focus.test(p.id) ? { transparent: true, opacity: .5 } : {})
    if (m.lock) this.lockParts(m, color); else {
      for (const p of m.parts) { const g = this.geo(p.mesh), one = i => { const o = this.mesh(g, color(p)); this.items.push({ p, i, o, base: M4(p.place[i] || new THREE.Matrix4().toArray()), color: o.material.color.clone() }); return o }
        p.place.forEach((_, i) => one(i)); if (!p.place.length) { const o = one(0); if (p.id === 'memory') this.items.at(-1).side = true; else { o.visible = false; this.items.at(-1).loose = true; if (p.tablet != null) { one(0).visible = false; this.items.at(-1).loose = true; this.items.at(-1).second = true } } } }
      this.has = { 1: m.parts.some(p => p.id === 'block1'), 2: m.parts.some(p => p.id === 'block2') }; this.L = { 1: M4(m.W1L), 2: M4(m.W2L) }; const sph = new THREE.SphereGeometry(m.P.real / 2, 14, 10), n = 900; this.balls = new THREE.InstancedMesh(sph, new THREE.MeshStandardMaterial({ color: '#AEB6BB', metalness: .85, roughness: .28 }), n); this.balls.castShadow = true; this.balls.frustumCulled = false; this.balls.count = 0; this.root.add(this.balls)
    }
    this.step = null; this.update(); this.fit()
  }
  /** what the arithmetic says about this word: decides which bars are stopped and which wheels turn */
  show(step, model) {
    this.step = step; this.model = model; const m = this.m; if (!m) return
    if (!m.lock && step) { const e01 = m.e01, X1 = new Array(m.D1.R).fill(0), X2 = new Array(m.D2.R).fill(0); step.x.forEach((v, i) => { X1[i + (i >= e01 ? m.gap1 : 0)] = v }); step.y.forEach((v, i) => { X2[i + (i >= m.H ? m.gap : 0)] = v })
      const w1 = Array.from({ length: m.D1.R }, () => new Array(m.H).fill(0)), w2 = Array.from({ length: m.D2.R }, () => new Array(m.V).fill(0)); model.W1.forEach((r, i) => r.forEach((v, h) => { w1[i + (i >= e01 ? m.gap1 : 0)][m.H - 1 - h] = v })); model.W2.forEach((r, i) => { w2[i + (i >= m.H ? m.gap : 0)] = r }) // lanes of layer 1 lie the other way round
      this.X = { 1: X1, 2: X2 }; this.W = { 1: w1, 2: w2 }; this.rolls = {}; for (const n of [1, 2]) this.rolls[n] = this.rollPlan(n) }
    this.update()
  }
  rollPlan(n) { const { m } = this, floors = n === 1 ? m.floor1 : m.floor2; if (!floors) return null; const D = m['D' + n], p = m.P.pitch, X = this.X[n], out = []
    const floor = x => -m.P.dep - Math.max(0, x) * m.P.tan, xe = D.x1 + .2 + m.P.regT - m.P.regBack - m.P.real / 2 - .3; this.W[n][0].forEach((_, j) => { let k = 0; const on = []; for (let i = D.R - 1; i >= 0; i--) if (this.W[n][i][j]) on.push(i)
      const bias = n === 2 ? this.model.c[j] : 0
      for (const i of on) { const x = (i + .5) * p, y = (j + .5) * p, z0 = m.P.zPlate + m.P.real / 2 + .1; if (!X[i]) { out.push({ x, y, z0, stay: true }); continue } const zf = floor(x) + m.P.real / 2, ze = floor(xe) + m.P.real / 2, zb = floors[j] + m.stack[++k]; out.push({ x, y, z0, zf, xe, ze, zb, a: z0 - zf, b: xe - x, c: Math.max(0, ze - zb), row: i }) } }); out.max = Math.max(1, ...out.filter(q => !q.stay).map(q => q.a * .6 + q.b + q.c * .5)); return out }
  update() {
    const { m, pose, step } = this; this.dirty = this.shadows = true; if (!m) return; if (m.lock) return this.lockPose()
    const P = m.P, T = new THREE.Matrix4(), R = new THREE.Matrix4(), S = new THREE.Matrix4(), Q = m.Q, E = this.explode, tmp = new THREE.Vector3(), X = this.X || { 1: [], 2: [] }
    const add = n => n === 1 ? pose.add1 : pose.add2, push = n => n === 1 ? pose.push1 : pose.push2, wheels = n => m.D1 && m['D' + n].kind === 'wheels', travel = n => ease(add(n)) * (m['D' + n].park - Q.start)
    const extra = step ? Math.max(0, m.goal - Math.max(...step.L)) : 0
    const LIFT = { frame: 0, selector: 1, gate: 1.7, weights: 2.4, comb: 1, carriage: 2.6, wheel: 2.6, shoe: 3.4 }
    for (const q of this.items) { const { p, o } = q, n = p.layer || 1, v = [0, 0, 0]; let spin = 0, axis = null; o.material.color.copy(q.color)
      if (q.side) { T.makeTranslation(m.D2.X + 70, -10, m.table); o.matrix.copy(T); continue }
      if (q.loose) { const use = this.keyUse(q); o.visible = !!use && !E; if (use) o.matrix.copy(use); continue }
      const bit = p.move === 'selector' ? X[n][p.rows[p.rows.length > 1 ? q.i : 0]] : 0
      if (p.move === 'comb') v[1] = -P.travel * push(n); else if (p.move === 'selector') { v[1] = bit ? 0 : -P.travel * push(n); if (bit) o.material.color.lerp(ON, p.group === 'weights' ? 0 : .8); else if (p.group === 'weights' && step) o.material.color.lerp(new THREE.Color('#D9B79D'), .75) }
      else if (p.move === 'gate') v[0] = -P.half * (1 - clamp(add(n) * 8)); else if (p.move === 'shoe') { const D = m['D' + n]; v[0] = (1 - Math.abs(1 - 2 * pose.shoe)) * (D.X + P.porch - 2) }
      else if (p.move === 'carriage' || p.move === 'wheel') { v[0] = travel(n); if (p.move === 'wheel' && step) { axis = 'y'; const x = Q.start + v[0]; let c = 0; this.W[n].forEach((r, i) => { if (X[n][i] && r[p.lane]) c += clamp((x - (i + .5) * P.pitch) / 5 + .5) }); if (n === 2) { c += extra * pose.pick; if (pose.pick > .97 && step.tie.includes(p.lane)) o.material.color.copy(WIN) } spin = c * Math.PI / 6 } }
      else if (p.move === 'finish') v[2] = -(m.finish - 0) * 0 - extra * P.pitch * pose.pick - 0; else if (p.move === 'drum' && step) { axis = 'z'; const V = m.V + 1, w = p.slot ? step.prev : step.cur, from = p.slot ? this.last?.prev ?? w : this.last?.cur ?? w; let d = w - from; if (d > V / 2) d -= V; if (d < -V / 2) d += V; spin = -(from + d * ease(pose.key)) * 2 * Math.PI / V }
      if (p.move === 'bail' && step) { const best = Math.max(...step.balls.map((b, i) => m.floor2[i] + m.stack[Math.min(b, 15)])); this.bailZ = Math.min(0, best + P.real / 2 - (m.D2.exitZ ?? this.exitZ(2)) + 3.2) * ease(pose.pick) }
      tmp.set(...v).transformDirection(this.L[n]).multiplyScalar(Math.hypot(...v)); T.makeTranslation(tmp.x, tmp.y, tmp.z + (p.move === 'bail' ? this.bailZ || 0 : 0) + E * ((LIFT[p.move] ?? LIFT[p.group] ?? 0) * 34 + (n === 1 && p.move !== undefined ? 0 : 0)))
      if (E) { const out = /^(register|bias|bail|finish|fingers)/.test(p.id) ? 1 : 0; if (out) { tmp.set(p.id.startsWith('fingers') ? 0 : /^bias/.test(p.id) ? 90 : 50, 0, 0).transformDirection(this.L[n]).multiplyScalar(E * (p.id.startsWith('fingers') ? 0 : /^bias/.test(p.id) ? 90 : 45)); S.makeTranslation(tmp.x, tmp.y, p.id.startsWith('fingers') ? E * 50 : 0); T.multiply(S) } if (n === 1) { tmp.set(-1, 0, 0).transformDirection(this.L[1]); S.makeTranslation(tmp.x * E * 130, tmp.y * E * 130, 0); T.premultiply(S) } }
      o.matrix.copy(T).multiply(q.base); if (axis) o.matrix.multiply(axis === 'y' ? R.makeRotationY(spin) : R.makeRotationZ(spin)) }
    this.placeBalls()
  }
  exitZ(n) { const D = this.m['D' + n]; return -this.m.P.dep - D.x1 * this.m.P.tan }
  keyUse({ p, second }) { const { m, step, pose } = this; if (!step) return null; const slide = new THREE.Matrix4().makeTranslation(0, -34 * (1 - ease(pose.key)), 0), at = (n, seat) => this.L[n].clone().multiply(slide).multiply(M4(seat))
    if (p.key != null) return p.key === step.cur ? at(1, m.seats.now[0]) : p.key === step.prev ? at(1, m.seats.before[0]) : null
    return p.tablet === step.rec ? second ? at(2, m.seats.rec2) : at(1, m.seats.rec1) : null }
  placeBalls() { const { m, balls, pose, step } = this; if (!balls) return; let c = 0; const T = new THREE.Matrix4(), v = new THREE.Vector3(); if (step && !this.explode) for (const n of [1, 2]) { const plan = this.rolls[n]; if (!plan || !this.has[n]) continue; const D = m['D' + n], a = n === 1 ? pose.add1 : pose.add2, sx = (1 - Math.abs(1 - 2 * pose.shoe)) * (D.X + m.P.porch) , filled = q => pose.shoe >= .5 || q.x < sx - 6; let far = clamp(a * 1.12 - .06) * plan.max
      if (pose.reset) continue; for (const q of plan) { if (!filled(q) || c >= 900) continue; if (q.stay) v.set(q.x, q.y, q.z0 - clamp(a * 10) * 1.9); else { let d = far; const A = q.a * .6, B = q.b, C = q.c * .5; if (d < A) v.set(q.x, q.y, q.z0 - q.a * (d / A) ** 1.6); else if (d < A + B) { const u = d - A; v.set(q.x + u, q.y, q.zf + (q.ze - q.zf) * u / B) } else { const u = clamp((d - A - B) / Math.max(C, .01)); v.set(q.xe, q.y, q.ze - q.c * u) } }
        v.applyMatrix4(this.L[n]); T.makeTranslation(v.x, v.y, v.z); balls.setMatrixAt(c++, T) } } balls.count = c; balls.instanceMatrix.needsUpdate = true }

  // ---------------------------------------------------------------- the three combs: bars slide, springs stretch
  lockParts(m, color) {
    const { D } = m, p = D.L.pitch; this.combs = {}
    for (const q of m.parts) { if (q.key != null) { for (let i = 0; i < 3; i++) { const o = this.mesh(this.geo({ p: q.mesh.p, t: q.mesh.t }), color(q)); o.visible = false; this.items.push({ p: q, o, slot: i, color: o.material.color.clone() }) } continue }
      if (q.strip != null) { const g = this.geo(q.mesh); for (let i = 0; i < q.qty; i++) { const o = this.mesh(g, this.mat(PAPER)); o.visible = false; this.items.push({ p: q, o, nth: i }) } continue }
      if (q.id === 'rack') { this.rackAt = [D.x0 - m.att.W - 26, D.Y - (m.att.lines + 1) * m.att.line, 0]; const o = this.mesh(this.geo(q.mesh), this.mat(TINT.frame)); this.items.push({ p: q, o, base: new THREE.Matrix4().makeTranslation(...this.rackAt) }); continue }
      const g = this.geo(q.mesh), mat = color(q), o = this.mesh(g, mat); this.items.push({ p: q, o, base: M4(q.place[0]), color: mat.color.clone() }); if (q.id === 'base') continue
      const k = q.id.at(-1), alongX = k === 'B', n = q.mesh.p.length / 3, idx = new Int16Array(n), w = new Float32Array(n), start = (alongX ? D.X : D.Y) + 3, count = k === 'A' ? D.R : k === 'B' ? D.H : D.V
      for (let i = 0; i < n; i++) { const x = q.mesh.p[i * 3], y = q.mesh.p[i * 3 + 1], u = alongX ? x : y, c = alongX ? y : x; idx[i] = clamp(Math.floor(c / p), 0, count - 1); w[i] = clamp((u - start) / (D.spring - .2)) }
      const col = new Float32Array(n * 3).fill(1); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); mat.vertexColors = true; const tone = mat.color.clone(); mat.color.set('#fff'); this.combs[k] = { rest: q.mesh.p.slice(), g, idx, w, axis: alongX ? 0 : 1, n, tone } }
  }
  lockPose() { const { m, pose, step, explode: E } = this, { D } = m, L = D.L, s = L.stroke, a = ease(pose.push1), b = ease(pose.add1) * L.pull, c = ease(pose.pick) * L.pull
    const lift = { base: 0, combA: 1, combB: 2, combC: 3 }; for (const q of this.items) { if (q.p.strip != null || q.p.id === 'rack') { q.o.matrix.copy(q.base || q.o.matrix); continue } if (q.p.key != null) { const w = step && [step.cur, step.prev, step.rec][q.slot]; q.o.visible = !!step && w === q.p.key; if (q.o.visible) q.o.matrix.copy(M4(m.seats[q.slot])).premultiply(new THREE.Matrix4().makeTranslation(0, -7 * (1 - a) - 30 * (1 - ease(pose.key)), 16 * (1 - ease(pose.key)) + 2 * (a > 0 && a < 1 ? 1 : 0) + E * 60)); continue } q.o.matrix.copy(q.base).premultiply(new THREE.Matrix4().makeTranslation(0, 0, E * 46 * lift[q.p.id])) }
    if (m.att) this.rackPose()
    if (!this.combs.A) return; const set = (...a) => this.slide(...a)
    const x = step ? step.x : new Array(D.R).fill(0), y = step ? step.y : new Array(D.H).fill(0), f = step ? step.free : new Array(D.V).fill(0), blocked = .3
    set('A', x.map(v => v ? s * a : 0), 0, i => x[i] ? a : 0, ON); set('B', y.map(v => v ? Math.min(b, s) : Math.min(b, blocked)), b, i => y[i] && b > s ? .55 : 0, new THREE.Color('#fff')); set('C', f.map(v => v ? Math.min(c, s) : Math.min(c, blocked)), c, i => f[i] && c > s ? 1 : 0, new THREE.Color('#fff'))
  }

  /** learned attention: the poem on its rack, and the newest card tried on every earlier line. It lies flat where all its pins find holes, and stands on its pins elsewhere */
  rackPose() { const { m, pose, step } = this, { att: a } = m, [X, Y, Z] = this.rackAt, W = step ? step.words : [], used = {}, y = i => Y + (a.lines - i) * a.line + a.rib / 2 + .2, T = (...v) => new THREE.Matrix4().makeTranslation(...v)
    const K = W.length - 1, walk = step?.asks && K > 0, u = clamp(pose.look) * K, j = Math.min(K - 1, Math.floor(u)), f = u - j, flat = i => step.flat.includes(i), told = i => walk && (pose.look >= 1 || K - i <= j)
    for (const q of this.items) if (q.p.strip != null) { let n = -1, k = 0; W.forEach((w, i) => { if (w === q.p.strip && k++ === q.nth) n = i + 1 }); q.o.visible = n > 0 && n <= a.lines; if (q.o.visible) { q.o.matrix.copy(T(X, y(n), Z + a.floor)); q.o.material.color.set(told(n) && flat(n) ? pose.look >= 1 && step.at === n ? '#E0752D' : '#FFE14D' : PAPER) } }
    if (!walk) return; const c = this.items.find(q => q.slot === 0 && q.p.key === step.cur); if (!c) return
    const rest = i => a.floor + a.thick + (flat(i) ? 0 : a.pinH), at = pose.look >= 1 ? step.at > 0 ? step.at : 1 : null, i0 = at ?? K - j, i1 = Math.max(1, i0 - 1), g = at ? 0 : ease((f - .55) / .45), yy = mix(y(i0), y(i1), g) + a.strip / 2 - a.mid, z = mix(rest(i0), rest(i1), g) + Math.sin(g * Math.PI) * 5, h = ease(pose.key)
    const S = M4(m.seats[0]).elements, out = h * 1, arc = Math.sin(h * Math.PI) * 45; if (h < 1 || pose.push1 <= 0) c.o.matrix.copy(T(mix(X + a.x, S[12], out), mix(yy, S[13] - 7, out), mix(Z + z, S[14], out) + arc)) }

  /** one comb: where every bar is, where its spine is, and what lights up */
  slide(k, slide, spine, tone, hot, red) { const { rest, g, idx, w, axis, n, tone: base } = this.combs[k], pos = g.attributes.position.array, col = g.attributes.color.array, C = new THREE.Color(), cs = slide.map((_, i) => { const v = tone(i); return v === 2 ? red.toArray() : v > 0 ? C.copy(base).lerp(hot, v).toArray() : base.toArray() }), bt = base.toArray()
      for (let i = 0; i < n; i++) { const j = idx[i], v = i * 3; pos[v + axis] = rest[v + axis] + slide[j] + (spine - slide[j]) * w[i]; const q = w[i] > 0 ? bt : cs[j]; col[v] = q[0]; col[v + 1] = q[1]; col[v + 2] = q[2] } g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true; g.computeBoundingSphere() }
  /** a crank machine, small or big. Bars slide and springs stretch as in the comb machine; pull bars follow their spine, wheels and levers turn */
  crankParts(r, D) { this.clear(); this.turn = D.E ? [.12, -1] : [.35, -1]; this.combs = {}; this.crankD = D; this.stood = ''; const { p } = D
    for (const q of r.parts) { if (q.hidden) continue; const see = q.id === 'cam disc' || q.wheel, g = this.geo(q.mesh), mat = this.mat(TINT[q.group], see ? { transparent: true, opacity: D.E ? .3 : .38, depthWrite: false } : {})
      for (const at of [q.at, ...q.also || []]) { const o = this.mesh(g, mat), base = new THREE.Matrix4().makeTranslation(...at); if (see) o.castShadow = false; o.matrix.copy(base); this.items.push({ p: q, o, base }) } if (!q.comb) continue
      const alongX = 'BDG'.includes(q.comb), n = q.mesh.p.length / 3, idx = new Int16Array(n), w = new Float32Array(n), start = (alongX ? D.X : D.Y) + 3, count = D.P.count[q.comb], row = y => q.comb === 'B' ? y / p : q.comb === 'D' ? -y / p : -(y - D.rowG(0) - p / 2) / p
      for (let i = 0; i < n; i++) { const x = q.mesh.p[i * 3], y = q.mesh.p[i * 3 + 1]; idx[i] = clamp(Math.floor(alongX ? row(y) : x / p), 0, count - 1); w[i] = clamp(((alongX ? x : y) - start) / (D.spring - .2)) }
      g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3)); mat.vertexColors = true; const tone = mat.color.clone(); mat.color.set('#fff'); this.combs[q.id] = { rest: q.mesh.p.slice(), g, idx, w, axis: alongX ? 0 : 1, n, tone, k: q.comb } }
    this.shadows = true; this.fit() }
  crankLive(sim, noise) { const now = sim.angle + ' ' + noise; if (this.stood === now) return; this.stood = now
    const D = this.crankD, a = sim.angle * Math.PI / 180, white = new THREE.Color('#fff'), M = THREE.Matrix4, T = (x, y, z = 0) => new M().makeTranslation(x, y, z), Z = v => new M().makeRotationZ(v), [kx, ky] = D.E || [D.xc, D.yc]; this.dirty = this.shadows = true
    for (const [id, c] of Object.entries(this.combs)) { const k = c.k; this.slide(id, [...sim.pos[k]], sim.spine[k], i => sim.pos[k][i] > sim.L.mid ? k === 'A' ? 1 : k === 'C' ? 1 : .55 : 0, k === 'A' ? ON : white) }
    for (const { p: q, o, base } of this.items) { const id = q.id, m = o.matrix; if (id === 'L') m.copy(base).premultiply(T(sim.pos.L[0], 0)); else if (q.pull) m.copy(base).premultiply('AC'.includes(q.pull) ? T(0, sim.spine[q.pull]) : T(sim.spine[q.pull], 0)); else if (q.wheel) m.copy(base).multiply(Z(D.turn[q.wheel](a)))
      else if (id === 'cam disc') m.copy(base).multiply(Z(a)); else if (id === 'knob') m.copy(base).premultiply(T(-kx, -ky)).premultiply(Z(a)).premultiply(T(kx, ky)); else if (id === 'noise disc') m.copy(base).multiply(Z(noise))
      else if (id.startsWith('lever')) { const k = id.at(-1), [x, y] = D.lever[k].pivot; m.copy(base).premultiply(T(-x, -y)).premultiply(Z(D.tilt(k, sim.drive[k]) - D.tilt(k, 0))).premultiply(T(x, y)) } } }

  /** the comb machine as the physics has it: c is a Combs, see ../physics.js */
  lockLive(c) { const { m } = this, off = c.wrong(), red = new THREE.Color('#D8321F'); this.dirty = this.shadows = true
    for (const q of this.items) if (q.p.key != null) { q.o.visible = c.words[q.slot] === q.p.key && c.card > -5.9; if (q.o.visible) q.o.matrix.copy(M4(m.seats[q.slot])).premultiply(new THREE.Matrix4().makeTranslation(0, c.card - 2.6, 0)) } else q.o.matrix.copy(q.base)
    for (const [k, on] of [['A', c.x.A.map(v => v > 2 ? 1 : 0)], ['B', c.x.B.map(v => v > 2 ? .55 : 0)], ['C', c.x.C.map(v => v > 2 ? 1 : 0)]]) { const bad = new Set(off[k]), hot = k === 'A' ? ON : new THREE.Color('#fff'); this.slide(k, [...c.x[k]], k === 'A' ? 0 : c.S[k], i => bad.has(i) ? 2 : on[i], hot, red) } }

  /** loose parts side by side, as on a tray */
  exhibit(m) { this.clear(); this.turn = [-.35, -1]; let x = 0, y = 0, high = 0; for (const p of m.parts) { const g = this.geo(p.mesh); g.computeBoundingBox(); const drum = p.move === 'drum', M = drum ? new THREE.Matrix4().makeRotationY(Math.PI / 2) : new THREE.Matrix4(), b = g.boundingBox.clone().applyMatrix4(M), s = b.getSize(new THREE.Vector3()); if (x && x + s.x > 150) { x = 0; y -= high + 8; high = 0 } const o = this.mesh(g, this.mat(TINT[p.group])); o.matrix.makeTranslation(x - b.min.x, y - b.max.y, -b.min.z).multiply(M); x += s.x + 8; high = Math.max(high, s.y); this.items.push({ p, o }) } this.shadows = true; this.fit() }

  // ---------------------------------------------------------------- samples
  sample(c) {
    this.clear(); this.cell = c; this.turn = c.parts.some(p => p.fluid) ? [.7, 1] : [-.5, -1]; const box = new THREE.Box3()
    for (const p of c.parts) { const col = p.tint === 5 ? '#3E8EDE' : CELL[p.tint] || '#ccc', o = p.tint >= 4 ? { transparent: true, opacity: p.tint === 5 ? .75 : .3, depthWrite: false } : p.bought || p.ball ? { metalness: .8, roughness: .3, color: '#AEB6BB' } : {}
      if (p.fluid) { this.items.push({ p, boxes: Array.from({ length: Math.max(...p.fluid.map(f => f.length)) }, () => { const m = this.mesh(new THREE.BoxGeometry(1, 1, 1), this.mat(col, o)); m.castShadow = false; return m }) }) }
      else if (p.cord) { const l = this.mesh(new THREE.BufferGeometry(), this.mat('#33434A')); this.items.push({ p, cord: l }) }
      else if (p.ball) this.items.push({ p, list: Array.from({ length: Math.max(...p.at.map(a => a.length)) }, () => this.mesh(new THREE.SphereGeometry(2.2, 20, 14), this.mat('#AEB6BB', { metalness: .85, roughness: .28, flatShading: false }))) })
      else if (p.frames) { const g = p.frames.map(f => this.geo(f)), m = this.mesh(g[0], this.mat(col, o)); g[0].computeBoundingBox(); box.union(g[0].boundingBox); this.items.push({ p, geos: g, o: m }) }
      else { const g = this.geo(p.mesh); g.computeBoundingBox(); this.items.push({ p, inst: Array.from({ length: Math.max(...p.at.map(a => a.length)) }, () => this.mesh(g, this.mat(col, o))) }); p.at.forEach(a => a.forEach(m => box.union(g.boundingBox.clone().applyMatrix4(M4(m))))) }
    }
    this.time = 0; this.cellBox = box.isEmpty() ? null : box; this.cellAt(0); this.fit()
  }
  cellAt(t) { const at = a => { const f = t * a.length, i = Math.floor(f) % a.length, j = (i + 1) % a.length; return [a[i], a[j], f - Math.floor(f), i] }
    for (const q of this.items) { const { p } = q
      if (q.boxes) { const [a] = at(p.fluid); q.boxes.forEach((b, i) => { const f = a[i]; b.visible = !!f && f[5] - f[4] > .05; if (b.visible) b.matrix.makeTranslation((f[0] + f[1]) / 2, (f[2] + f[3]) / 2, (f[4] + f[5]) / 2).multiply(new THREE.Matrix4().makeScale(f[1] - f[0] - .05, f[3] - f[2], f[5] - f[4])) }) }
      else if (q.cord) { const [a] = at(p.cord), path = new THREE.CurvePath(); for (let i = 1; i < a.length; i++) path.add(new THREE.LineCurve3(new THREE.Vector3(...a[i - 1]), new THREE.Vector3(...a[i]))); q.cord.geometry.dispose(); q.cord.geometry = new THREE.TubeGeometry(path, a.length * 3, .45, 6) }
      else if (q.list) { const [a] = at(p.at); q.list.forEach((b, i) => { b.visible = !!a[i]; if (a[i]) b.matrix.makeTranslation(...a[i]) }) }
      else if (q.geos) q.o.geometry = q.geos[Math.floor(t * q.geos.length) % q.geos.length]
      else { const [a, b, u] = at(p.at); q.inst.forEach((o, i) => { o.visible = !!a[i]; if (a[i]) o.matrix.fromArray(a.length === b.length ? a[i].map((v, k) => v + (b[i][k] - v) * u) : a[i]) }) } }
    this.dirty = this.shadows = true }

  // ---------------------------------------------------------------- camera
  fit() { this.root.updateMatrixWorld(true); const b = this.cellBox && this.cell ? this.cellBox.clone() : new THREE.Box3(); if (!this.cell) for (const q of this.items) if (q.o?.visible && !q.side) { q.o.updateMatrixWorld(true); q.o.geometry.boundingBox || q.o.geometry.computeBoundingBox(); b.union(q.o.geometry.boundingBox.clone().applyMatrix4(q.o.matrix)) } if (b.isEmpty()) return; this.box = b; const c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3()), r = s.length() / 2
    this.floor.scale.set(r * 14, r * 14, 1); this.floor.position.set(c.x, c.y, b.min.z - .2); this.sun.position.set(c.x - r * 1.1, c.y - r * 1.2, c.z + r * 2.4); this.sun.target.position.copy(c); const k = this.sun.shadow.camera; k.left = k.bottom = -r * 1.5; k.right = k.top = r * 1.5; k.near = r * .3; k.far = r * 6; k.updateProjectionMatrix(); this.frame() }
  frame() { const hide = this.under ? Math.min(this.h * .5, this.under.offsetHeight + 26) : 0, top = this.under ? 70 : 0, free = Math.max(.3, 1 - (hide + top) / this.h); this.cam.setViewOffset(this.w, this.h, 0, (hide - top) / 2, this.w, this.h)
    const b = this.box, c = b.getCenter(new THREE.Vector3()), [tx, ty] = this.turn, d = this.held ? this.cam.position.clone().sub(this.ctl.target).normalize() : new THREE.Vector3(tx, ty, this.up).normalize(), z = d.clone(), x = new THREE.Vector3(0, 0, 1).cross(z).normalize(), y = z.clone().cross(x), t = Math.tan(this.cam.fov * Math.PI / 360) * .9; let far = 0, px = [1e9, -1e9], py = [1e9, -1e9]
    for (let i = 0; i < 8; i++) { const v = new THREE.Vector3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).sub(c), q = v.dot(z); far = Math.max(far, q + Math.abs(v.dot(x)) / (t * this.cam.aspect), q + Math.abs(v.dot(y)) / (t * free)) }
    this.ctl.target.copy(c); this.cam.position.copy(c).addScaledVector(d, far); this.cam.near = far / 40; this.cam.far = far * 12; this.cam.updateProjectionMatrix(); this.ctl.update(); this.dirty = true }
  render(dt) { this.ctl.update(); if (this.cell) { this.time = (this.time + dt / 7) % 1; this.cellAt(this.time) } if (!this.dirty) return; this.dirty = false; if (this.shadows) { this.r.shadowMap.needsUpdate = true; this.shadows = false } this.r.render(this.scene, this.cam) }
}
