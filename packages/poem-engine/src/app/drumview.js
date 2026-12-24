// The drum machine in 3D. The worker sends the solids part by part and, for every moment, where they stand.
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
/** what a part is for: [key, name, colour, which parts, how the language model calls it]. The order counts: the first pattern that fits */
export const GROUPS = [
  ['feelers', 'Feelers', '#C9483B', /^(feeler|carriage|knife|blade)/, 'hidden units'],
  ['rings', 'Word drum', '#E0752D', /^(ring \d|hub$|ratchet with|cap, ratchet|pointer|cap, pointer|stub axle|axle)/, 'output layer'],
  ['look', 'Look-up drum', '#1F7A8C', /^(hub of the look|stave|flange of the look|cap, look)/, 'embeddings'],
  ['discs', 'Memory discs', '#F0C24B', /^(disc [AB\d]|code|sleeve|key \d|comb of|gib|ring that keeps)/, 'attention'],
  ['levers', 'Levers and cams', '#8FA7A6', /^(lever|bar |latch|roller|lock lever|left arm|right arm|lift lever|cam |cam,|cap, (lever|cam|last|lock|lift|reset)|ring on the rod|programme shaft|wedge, shaft|wedge \d+, lever axle|barrel|catch|post of|cap, post|cheek|rocker|bolt of|wedge, bolt|bearing beside|tube beside|guard of|disc of the guard)/, 'order of the steps'],
  ['drive', 'Handles and gears', '#5B6770', /^(wheel|pinion|right handle|wedge, right|shaft|left handle|crank|cap, (crank|left|gear)|finger|gear|pawl|ring beside|bank of|cap, bank)/, ''],
  ['frame', 'Frame', '#D5D1C3', /./, ''],
]
export const groupOf = name => GROUPS.find(g => g[3].test(name))[0]
export class DrumView {
  constructor(canvas) {
    this.canvas = canvas; const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); r.setPixelRatio(Math.min(devicePixelRatio, 2))
    const s = this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(28, 1, 10, 9000); this.cam.up.set(0, 0, 1); const c = this.ctl = new OrbitControls(this.cam, canvas); c.enableDamping = true; c.enableZoom = c.enablePan = false; c.maxPolarAngle = 1.9; canvas.style.touchAction = 'pan-y' // a finger that moves up or down scrolls the page
    s.add(new THREE.HemisphereLight('#ffffff', '#8c9794', 1.7)); const sun = new THREE.DirectionalLight('#fff4e0', 2.3), back = new THREE.DirectionalLight('#cfe4ff', .8); sun.position.set(-1.2, -1.6, 2.4); back.position.set(2, 2, .6); s.add(sun, back)
    this.root = new THREE.Group(); s.add(this.root); this.parts = []; this.hidden = new Set(); const mat = (c, k) => new THREE.MeshStandardMaterial({ color: new THREE.Color(c).multiplyScalar(k), roughness: .6, metalness: .02, flatShading: true }); this.mats = Object.fromEntries(GROUPS.map(g => [g[0], mat(g[2], 1)])); this.shade = Object.fromEntries(GROUPS.map(g => [g[0], mat(g[2], .72)])); this.f = this.goal = 0; this.dirty = true; c.addEventListener('change', () => { this.dirty = true }); this.turn = [1, -.6, .42]; this.near = .93
    new ResizeObserver(() => this.size()).observe(canvas.parentElement); this.size()
  }
  size() { const b = this.canvas.parentElement.getBoundingClientRect(); if (!b.width || !b.height) return; this.r.setSize(b.width, b.height, false); this.cam.aspect = b.width / b.height; this.cam.updateProjectionMatrix(); this.frame(); this.dirty = true }
  /** every second part of a group is a little darker, so that a drum shows the rings or strips it is built from */
  /** another frame: every part is new */
  clear() { for (const o of this.parts) if (o) { this.root.remove(o); o.geometry.dispose() } this.parts = []; this.at = null; this.dirty = true }
  names(names) { this.list = names; const n = {}; this.odd = names.map(x => { const k = groupOf(x); n[k] = (n[k] || 0) + 1; return n[k] % 2 === 0 }); this.hubOf = names.indexOf('hub of the look-up drum'); this.counts = n }
  part(i, { p, t }) { const old = this.parts[i], g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setIndex(new THREE.BufferAttribute(t, 1)); if (old) { old.geometry.dispose(); old.geometry = g } else { const k = groupOf(this.list[i]), o = new THREE.Mesh(g, (this.odd[i] ? this.shade : this.mats)[k]); o.group = k; o.matrixAutoUpdate = false; o.frustumCulled = false; o.visible = !this.hidden.has(k); this.parts[i] = o; this.root.add(o); if (this.at) this.place(this.at) } this.dirty = true }
  place(at) { this.at = at; this.parts.forEach((o, i) => o.matrix.fromArray(at, i * 16)); if (this.f) this.spread(); this.dirty = true }
  /** taken apart: every part moves along the axles, away from the middle of the machine, and the strips of the look-up drum (named stave in the drawing) away from their core. Only the picture: nothing is checked in this state */
  spread() { const f = this.f, c = this.parts.map(o => { if (!o) return null; o.geometry.boundingBox || o.geometry.computeBoundingBox(); return o.geometry.boundingBox.getCenter(new THREE.Vector3()).applyMatrix4(o.matrix) }), xs = c.filter(Boolean).map(v => v.x), mid = (Math.min(...xs) + Math.max(...xs)) / 2, hub = c[this.hubOf]
    this.parts.forEach((o, i) => { if (!o) return; const e = o.matrix.elements; e[12] += f * 1.5 * (c[i].x - mid); if (hub && /^stave/.test(this.list[i])) { const y = c[i].y - hub.y, z = c[i].z - hub.z, l = Math.hypot(y, z) || 1; e[13] += f * 45 * y / l; e[14] += f * 45 * z / l } }) }
  apart(on) { this.goal = on ? 1 : 0; this.dirty = true }
  show(group, on) { on ? this.hidden.delete(group) : this.hidden.add(group); for (const o of this.parts) if (o?.group === group) o.visible = on; this.dirty = true }
  /** the parts that work in this step light up */
  light(groups) { for (const set of [this.mats, this.shade]) for (const k in set) { const m = set[k]; m.emissive.set(groups.includes(k) ? m.color : '#000000'); m.emissiveIntensity = .28 } this.dirty = true }
  /** the machine from its other end, where the other handle is */
  flip() { const d = this.cam.position.clone().sub(this.ctl.target); this.cam.position.set(this.ctl.target.x - d.x, this.ctl.target.y + d.y, this.cam.position.z); this.frame() }
  zoom(f) { this.near = Math.max(.4, Math.min(1.3, this.near * f)); this.frame() }
  /** whole machine in the picture: 522 x 501 x 376 mm at most */
  frame() { const box = new THREE.Box3(new THREE.Vector3(-65, -205, -270), new THREE.Vector3(400, 270, 130)); if (this.parts.length > 160 && this.at) { box.makeEmpty(); for (const o of this.parts) if (o) { o.geometry.boundingBox || o.geometry.computeBoundingBox(); box.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrix)) } } const c = box.getCenter(new THREE.Vector3()), z = this.held ? this.cam.position.clone().sub(this.ctl.target).normalize() : new THREE.Vector3(...this.turn).normalize(), x = new THREE.Vector3(0, 0, 1).cross(z).normalize(), y = z.clone().cross(x), t = Math.tan(this.cam.fov * Math.PI / 360) * .94; let far = 0
    for (let i = 0; i < 8; i++) { const v = new THREE.Vector3(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).sub(c), q = v.dot(z); far = Math.max(far, q + Math.abs(v.dot(x)) / (t * this.cam.aspect), q + Math.abs(v.dot(y)) / t) }
    this.held = true; this.ctl.target.copy(c); this.cam.position.copy(c).addScaledVector(z, far * this.near); this.ctl.update(); this.dirty = true }
  render() { this.ctl.update(); if (this.f !== this.goal && this.at) { this.f = Math.abs(this.goal - this.f) < .07 ? this.goal : this.f + (this.goal - this.f) * .18; this.place(this.at); this.frame() } if (!this.dirty) return false; this.dirty = false; this.r.render(this.scene, this.cam); return true }
}
