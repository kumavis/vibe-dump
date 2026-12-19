// BoardView: owns the three.js scene, syncs it from engine state, animates
// engine events, draws UI highlights on the ground and handles picking + camera.
import * as THREE from 'three';
import { createRenderer, buildStage, buildWell, FIELD } from './stage.js';
import { buildModel, disposeModel, teamColor, isWallModel, debrisColors } from './models.js';
import { buildProp, buildWall } from './props.js';
import { Vfx, VFX, vfxKey } from './vfx.js';
import * as sfx from './sfx.js';

const ease = {
  out: (t) => 1 - (1 - t) ** 3,
  inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
  lin: (t) => t,
  in: (t) => t * t,
  back: (t) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2,
};
const MELEE = 1.5;          // RULES.meleeRange (engagement, strike-back)
const CAPTURE_R = 2.5;      // RULES.captureRadius default (def.captureRadius overrides)
const FIGURE = { unit: 1.6, commander: 1.6, emplacement: 1.3, artifact: 1 };
const LBL_W = 256, LBL_H = 150;
const sleep = (bv, ms) => bv._tween(ms, () => {});
const mobile = (e) => e.kind === 'unit' || e.kind === 'commander';
// Invalid-target marker colours by error code (targetError / attackError codes).
const BAD = { range: 0x8a8f99, los: 0xd83030, guard: 0x7b4fd6, engaged: 0xe06a10 };
const HIT = new Set(['damageDealt', 'healed']), POP = new Set(['statusApplied', 'modApplied', 'apChanged']);
const QUIET = new Set(['stackResolved', 'stackPushed', 'phaseChanged', 'manaChanged']);   // no animation of their own
const GID = (e) => e.targetId ?? e.id;
const PROJ = new Set(['fire', 'plague', 'shell', 'lightning', 'bone', 'thorn', 'water', 'wind', 'arcane', 'steam', 'heal']);
const SHAKE_CAP = 0.5; // world units of camera shake, whatever the damage

function textSprite(text, color = '#222', size = 64, outline = '#fff') {
  const c = document.createElement('canvas');
  const g = c.getContext('2d');
  const font = `800 ${size}px system-ui, -apple-system, Segoe UI, sans-serif`;
  g.font = font;
  c.width = Math.ceil(g.measureText(text).width + size * 0.6); c.height = Math.ceil(size * 1.4);
  g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = size * 0.18; g.strokeStyle = outline; g.lineJoin = 'round';
  g.strokeText(text, c.width / 2, c.height / 2);
  g.fillStyle = color; g.fillText(text, c.width / 2, c.height / 2);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true, toneMapped: false }));
  sp.scale.set(c.width / c.height, 1, 1);
  sp.renderOrder = 20;
  return sp;
}

function colorOf(tint, fallback = 0xff7a30) {
  if (tint == null) return new THREE.Color(fallback);
  const named = { ashen: 0x7cc23a, plague: 0x7cc23a, brass: 0xf0a030, fire: 0xff6a20, frost: 0x6ad0ff, shadow: 0x6a4c9c, holy: 0xffd860 };
  if (typeof tint === 'string' && named[tint]) return new THREE.Color(named[tint]);
  try { return new THREE.Color(tint); } catch { return new THREE.Color(fallback); }
}

// Cone angle convention: degrees (full width). Values <= 2*PI are treated as radians.
const coneRad = (a) => (a > Math.PI * 2 ? (a * Math.PI) / 180 : a);
// Direction convention: number = radians atan2(dz, dx); or {x,z} vector.
const dirAngle = (d) => (typeof d === 'number' ? d : d ? Math.atan2(d.z, d.x) : 0);

/** Flat ground shape geometry (XZ plane after rotation) for an AreaSpec-ish shape. */
function shapeMesh(shape, p, mat) {
  let geo;
  if (shape === 'circle') geo = new THREE.CircleGeometry(p.radius, 48);
  else if (shape === 'cone') { const a = coneRad(p.angle); geo = new THREE.CircleGeometry(p.length, 32, -a / 2, a); }
  else { geo = new THREE.PlaneGeometry(p.length, p.width); geo.translate(p.length / 2, 0, 0); }
  const m = new THREE.Mesh(geo, mat);
  m.rotation.x = -Math.PI / 2;
  const holder = new THREE.Group();
  holder.add(m);
  // geometry angle 0 points +x; after -90deg X rotation, +y maps to -z, so rotate holder by -dir
  holder.rotation.y = -(p.dir ?? 0);
  holder.position.set(p.x, 0.04, p.z);
  return holder;
}
function outlineMesh(shape, p, mat, w = 0.12) {
  let geo;
  if (shape === 'circle') geo = new THREE.RingGeometry(p.radius - w / 2, p.radius + w / 2, 64);
  else if (shape === 'cone') {
    const a = coneRad(p.angle), pts = [new THREE.Vector2(0, 0)];
    for (let i = 0; i <= 24; i++) { const t = -a / 2 + (a * i) / 24; pts.push(new THREE.Vector2(Math.cos(t) * p.length, Math.sin(t) * p.length)); }
    pts.push(new THREE.Vector2(0, 0));
    return lineLoop(pts, p, mat);
  } else {
    const L = p.length, W = p.width / 2;
    return lineLoop([[0, -W], [L, -W], [L, W], [0, W], [0, -W]].map(([a, b]) => new THREE.Vector2(a, b)), p, mat);
  }
  const m = new THREE.Mesh(geo, mat);
  m.rotation.x = -Math.PI / 2;
  const holder = new THREE.Group(); holder.add(m);
  holder.position.set(p.x, 0.05, p.z);
  return holder;
}
function lineLoop(pts, p, mat, w = 0.1) { // thick polyline built from thin boxes
  const holder = new THREE.Group();
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], len = a.distanceTo(b);
    if (len < 1e-4) continue;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(len + w, w), mat);
    m.rotation.x = -Math.PI / 2;
    const g = new THREE.Group(); g.add(m);
    g.position.set((a.x + b.x) / 2, 0, -(a.y + b.y) / 2);
    g.rotation.y = Math.atan2(b.y - a.y, b.x - a.x);
    holder.add(g);
  }
  holder.rotation.y = -(p.dir ?? 0);
  holder.position.set(p.x, 0.05, p.z);
  return holder;
}
/** Flat polyline on the ground in world coordinates; `dash` = [on, off] lengths or null. */
function groundLine(pts, w, mat, y = 0.07, dash = null) {
  const g = new THREE.Group();
  const seg = (a, b) => {
    const len = Math.hypot(b.x - a.x, b.z - a.z);
    if (len < 1e-4) return;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(len, w), mat);
    m.rotation.x = -Math.PI / 2;
    const h = new THREE.Group(); h.add(m);
    h.position.set((a.x + b.x) / 2, y, (a.z + b.z) / 2);
    h.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x);
    g.add(h);
  };
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    if (!dash) { seg(a, b); continue; }
    const len = Math.hypot(b.x - a.x, b.z - a.z), ux = (b.x - a.x) / (len || 1), uz = (b.z - a.z) / (len || 1);
    for (let d = 0; d < len; d += dash[0] + dash[1]) {
      const e = Math.min(len, d + dash[0]);
      seg({ x: a.x + ux * d, z: a.z + uz * d }, { x: a.x + ux * e, z: a.z + uz * e });
    }
  }
  return g;
}
/** One flat dashed ring (XY plane, like RingGeometry): n dashes covering `frac` of each period. */
function dashedRingGeo(r, w, n, frac, phase = 0) {
  const pos = [], segs = 5, r0 = r - w / 2, r1 = r + w / 2;
  for (let i = 0; i < n; i++) {
    const a0 = ((i + phase) / n) * Math.PI * 2, span = (frac / n) * Math.PI * 2;
    for (let k = 0; k < segs; k++) {
      const t0 = a0 + (span * k) / segs, t1 = a0 + (span * (k + 1)) / segs;
      const c0 = Math.cos(t0), s0 = Math.sin(t0), c1 = Math.cos(t1), s1 = Math.sin(t1);
      pos.push(r0 * c0, r0 * s0, 0, r1 * c0, r1 * s0, 0, r1 * c1, r1 * s1, 0,
        r0 * c0, r0 * s0, 0, r1 * c1, r1 * s1, 0, r0 * c1, r0 * s1, 0);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  return g;
}
// Passive-area ring tints by what the area does, relative to the entity's owner.
const PASSIVE = {
  ally: { ring: 0x1f9a55, text: '#16723f' },     // helps its owner's side
  enemy: { ring: 0xc0267a, text: '#9c1a62' },    // hurts the other side
  any: { ring: 0x6b6f7a, text: '#4a4e58' },      // touches everyone
  capture: { ring: 0xa77a0c, text: '#7d5a06' },  // artifact capture zone
};
function disposeTree(o) {
  o.traverse((c) => {
    if (c.geometry && !c.geometry.userData?.shared) c.geometry.dispose?.();
    if (c.material) { c.material.map?.dispose(); c.material.dispose?.(); }
  });
}

export class BoardView {
  /** @param {HTMLCanvasElement} canvas  @param {{getDef?:(defId)=>object, getStats?:(state,id)=>object}} opts */
  constructor(canvas, opts = {}) {
    this.canvas = canvas;
    this.getDef = opts.getDef || (() => null);
    this.getStatsFn = opts.getStats || null;
    this.renderer = createRenderer(canvas);
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(38, 1, 0.5, 400);
    this.stage = buildStage(this.scene);
    this.root = new THREE.Group(); this.scene.add(this.root);
    this.hl = new THREE.Group(); this.scene.add(this.hl);
    this.fx = new THREE.Group(); this.scene.add(this.fx);
    this.vfx = new Vfx(this.scene, this.camera);
    this._shake = { amp: 0, t: 0 }; this._punch = 0;
    // Camera shake / punch; off by default for prefers-reduced-motion (setShake overrides).
    this.shakeEnabled = !(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
    this._focus = new Set(); // entities in the current animation (walls in front of them fade)
    this.ents = new Map();   // id -> record
    this.wells = new Map();  // id -> well api
    this.props = new Map();  // id -> group
    this.state = null;
    this.highlights = {};
    this._tweens = [];
    this.timeScale = 1; // debug: >1 slows every animation down
    this._playSeq = 0; this._ffSeq = 0; this._curSeq = 0;
    this._queue = Promise.resolve();
    this._raycaster = new THREE.Raycaster();
    this._ghosts = [];      // pooled ghost models for placement previews
    this.links = new THREE.Group(); this.scene.add(this.links); // engagement links
    // Live deploy lines: one dashed team-tinted chalk line per player across the table at its
    // commander's x (units/emplacements deploy at or behind it). Follows the commander mini
    // every frame, so it slides along with move/push animations.
    this.deployLines = [0, 1].map((p) => {
      const mat = new THREE.MeshBasicMaterial({ color: teamColor(p), transparent: true, opacity: 0.38, depthWrite: false, toneMapped: false });
      const g = groundLine([{ x: 0, z: FIELD.minZ + 0.25 }, { x: 0, z: FIELD.maxZ - 0.25 }], 0.12, mat, 0.028, [0.7, 0.45]);
      g.visible = false; g.name = `deployLine${p}`;
      this.scene.add(g);
      return g;
    });
    this.dragMoved = false; // true if the last right-button gesture was an orbit drag
    this._initCamera();
    this._resize = () => this.resize();
    window.addEventListener('resize', this._resize);
    if (window.ResizeObserver) { this._ro = new ResizeObserver(this._resize); this._ro.observe(canvas); }
    this.resize();
    this._clock = new THREE.Clock();
    const loop = () => { this._raf = requestAnimationFrame(loop); this.render(); };
    loop();
  }

  // ------------------------------------------------------------ camera
  _initCamera() {
    this.cam = { target: new THREE.Vector3(), yaw: Math.PI, pitch: 0.9, dist: 50 };
    this.resetCamera();
    const c = this.canvas;
    let drag = null;
    this._on = [];
    const on = (t, ev, fn, o) => { t.addEventListener(ev, fn, o); this._on.push([t, ev, fn, o]); };
    on(c, 'contextmenu', (e) => e.preventDefault());
    on(c, 'mousedown', (e) => { if (e.button === 2) { drag = { x: e.clientX, y: e.clientY, d: 0 }; this.dragMoved = false; } });
    on(window, 'mousemove', (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      drag.x = e.clientX; drag.y = e.clientY; drag.d += Math.abs(dx) + Math.abs(dy);
      if (drag.d > 5) this.dragMoved = true;
      this.cam.yaw += dx * 0.006;
      this.cam.pitch = THREE.MathUtils.clamp(this.cam.pitch + dy * 0.005, 0.3, 1.45);
    });
    on(window, 'mouseup', (e) => { if (e.button === 2) drag = null; });
    on(c, 'wheel', (e) => {
      e.preventDefault();
      this.cam.dist = THREE.MathUtils.clamp(this.cam.dist * Math.exp(e.deltaY * 0.0012), 12, 90);
    }, { passive: false });
    this._keys = new Set();
    const typing = (e) => /INPUT|TEXTAREA|SELECT/.test(e.target?.tagName || '');
    on(window, 'keydown', (e) => { if (!typing(e) && !e.ctrlKey && !e.metaKey) this._keys.add(e.key.toLowerCase()); });
    on(window, 'keyup', (e) => this._keys.delete(e.key.toLowerCase()));
    on(window, 'blur', () => this._keys.clear());
  }
  /** Camera shake and punch on hits (a reduce-motion option turns them off). */
  setShake(enabled) { this.shakeEnabled = !!enabled; if (!enabled) { this._shake.amp = 0; this._punch = 0; } }

  // Touch camera (gestures are recognised in InputController). The first change after a reset
  // remembers the framed view, so recentreCamera() can return to it.
  _camHome() {
    const c = this.cam;
    if (!this._home) this._home = { yaw: c.yaw, pitch: c.pitch, dist: c.dist, x: c.target.x, z: c.target.z };
  }
  /** Drag the ground by (dx, dy) screen px: the point under the finger follows it. */
  panScreen(dx, dy) {
    this._camHome();
    const c = this.cam, H = this.canvas.clientHeight || window.innerHeight;
    const k = (2 * c.dist * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2))) / H;
    const fx = -Math.cos(c.yaw), fz = -Math.sin(c.yaw), up = dy * k / Math.max(0.35, Math.sin(c.pitch));
    c.target.x = THREE.MathUtils.clamp(c.target.x + fz * dx * k + fx * up, FIELD.minX - 2, FIELD.maxX + 2);
    c.target.z = THREE.MathUtils.clamp(c.target.z - fx * dx * k + fz * up, FIELD.minZ - 2, FIELD.maxZ + 2);
  }
  zoomBy(k) { this._camHome(); this.cam.dist = THREE.MathUtils.clamp(this.cam.dist * k, 12, 90); }
  orbitBy(dyaw, dpitch = 0) {
    this._camHome();
    this.cam.yaw += dyaw;
    this.cam.pitch = THREE.MathUtils.clamp(this.cam.pitch + dpitch, 0.3, 1.45);
  }
  recentreCamera() {
    const h = this._home;
    if (!h) return;
    Object.assign(this.cam, { yaw: h.yaw, pitch: h.pitch, dist: h.dist });
    this.cam.target.set(h.x, 0, h.z);
  }
  // Touch screens: one frame after a reset (and whatever framing follows it), lift the own
  // commander clear of the resting hand, which a tap there would raise; zoom out if the enemy
  // commander would then go under the top HUD. Short screens (phones) also zoom in to fill.
  _touchFrame() {
    if (!document.documentElement.classList.contains('cf-touch')) return;
    const H = this.canvas.clientHeight || window.innerHeight;
    const cmds = [...this.ents.values()].filter((r) => r.kind === 'commander');
    const own = cmds.find((r) => r.owner === this.side), foe = cmds.find((r) => r.owner !== this.side);
    if (!own || !foe) return;
    const v = new THREE.Vector3();
    const sy = (r) => { v.copy(r.group.position).project(this.camera); return ((1 - v.y) / 2) * H; };
    const bottom = H - 112, top = Math.max(60, H * 0.15), fill = H < 600, near = Math.max(12, this.cam.dist * 0.5);
    for (let i = 0; i < 10; i++) {
      this._updateCamera(0); this.camera.updateMatrixWorld();
      const yo = sy(own), ye = sy(foe), span = yo - ye;
      if (!(span > 0)) break;
      const zoom = span > bottom - top + 1 || (fill && span < (bottom - top) * 0.95);
      const d = zoom ? THREE.MathUtils.clamp(this.cam.dist * Math.min(1.6, Math.max(0.6, span / (bottom - top))), near, 90) : this.cam.dist;
      if (Math.abs(d - this.cam.dist) > 0.01) this.cam.dist = d;
      else if (yo > bottom + 1 || (fill && yo < bottom - 4)) this.panScreen(0, bottom - yo);
      else break;
    }
    this._home = null;
  }

  // side: whose seat to look from (0 = -x, 1 = +x). Remembered for later resets.
  resetCamera(side = this.side || 0) {
    this.side = side;
    this._home = null;
    cancelAnimationFrame(this._touchFrameRaf);
    this._touchFrameRaf = requestAnimationFrame(() => this._touchFrame());
    const aspect = this.camera.aspect || 1.6;
    // Framed so the own commander clears the hand and the far commander clears the top HUD.
    Object.assign(this.cam, { yaw: side ? 0 : Math.PI, pitch: 0.9, dist: 64 * Math.max(1, 1.6 / aspect) });
    this.cam.target.set(side ? 5 : -5, 0, 0);
  }
  _updateCamera(dt) {
    const k = this._keys, c = this.cam;
    let f = 0, s = 0;
    if (k.has('w')) f += 1; if (k.has('s')) f -= 1; if (k.has('d')) s += 1; if (k.has('a')) s -= 1;
    if (f || s) {
      const fx = -Math.cos(c.yaw), fz = -Math.sin(c.yaw), sp = c.dist * 0.9 * dt;
      c.target.x = THREE.MathUtils.clamp(c.target.x + (fx * f - fz * s) * sp, FIELD.minX - 2, FIELD.maxX + 2);
      c.target.z = THREE.MathUtils.clamp(c.target.z + (fz * f + fx * s) * sp, FIELD.minZ - 2, FIELD.maxZ + 2);
    }
    const cp = Math.cos(c.pitch), dist = c.dist * (1 - this._punch);
    this.camera.position.set(c.target.x + Math.cos(c.yaw) * cp * dist, c.target.y + Math.sin(c.pitch) * dist, c.target.z + Math.sin(c.yaw) * cp * dist);
    this.camera.lookAt(c.target);
    this._punch *= Math.exp(-dt * 11);
    const sh = this._shake;
    if (sh.amp > 0.003) { // translational shake: orientation stays, so the board does not swim
      sh.t += dt;
      const a = sh.amp, t = sh.t * 60;
      this.camera.position.x += a * (Math.sin(t * 1.13) + 0.5 * Math.sin(t * 2.71)) / 1.5;
      this.camera.position.y += a * 0.6 * (Math.sin(t * 1.37 + 1) + 0.5 * Math.sin(t * 2.33)) / 1.5;
      this.camera.position.z += a * (Math.sin(t * 0.97 + 2) + 0.5 * Math.sin(t * 2.91)) / 1.5;
      sh.amp *= Math.exp(-dt * 9);
    } else sh.amp = 0;
  }
  resize() {
    const w = this.canvas.clientWidth || window.innerWidth, h = this.canvas.clientHeight || window.innerHeight;
    if (this._size === `${w}x${h}`) return;
    const first = !this._size;
    this._size = `${w}x${h}`;
    this.renderer.setSize(w, h, false);
    this.vfx?.setScale(h * this.renderer.getPixelRatio(), this.camera.fov);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    if (first) this.resetCamera();
  }

  // ------------------------------------------------------------ loop / tweens
  _tween(ms, fn, ez = ease.out) {
    return new Promise((res) => {
      if (ms <= 0 || this._curSeq <= this._ffSeq) { fn(1); res(); return; }
      this._tweens.push({ t0: performance.now(), ms: ms * this.timeScale, fn, ez, res });
    });
  }
  /** Complete every running and queued animation instantly. */
  fastForward() {
    this._ffSeq = this._playSeq;
    const list = this._tweens; this._tweens = [];
    for (const t of list) { t.fn(1); t.res(); }
    this.vfx.clear();
    this._shake.amp = 0; this._punch = 0;
  }
  get busy() { return this._curSeq < this._playSeq || this._tweens.length > 0; }

  render() {
    const dt = Math.min(0.05, this._clock.getDelta()), time = this._clock.elapsedTime;
    const now = performance.now();
    if (this._tweens.length) {
      const list = this._tweens; this._tweens = [];
      for (const t of list) {
        const k = Math.min(1, (now - t.t0) / t.ms);
        t.fn(t.ez(k));
        if (k >= 1) t.res(); else this._tweens.push(t);
      }
    }
    this.vfx.update(dt / Math.max(0.05, this.timeScale));
    for (const r of this.ents.values()) {
      const ud = r.model.userData;
      for (const s of ud.spin) s.obj.rotation.y += s.speed * dt;
      if (ud.bob) ud.bob.position.y = (ud.bob.userData.y0 ??= ud.bob.position.y) + Math.sin(time * 2 + r.phase) * 0.12;
      else if (ud.fig && mobile(r)) { // idle: a slow breath and sway
        ud.fig.scale.y = ud.figScale.y * (1 + 0.022 * Math.sin(time * 2.1 + r.phase));
        ud.fig.rotation.z = 0.018 * Math.sin(time * 1.3 + r.phase * 1.7);
      }
    }
    this._fadeWalls(dt);
    for (const w of this.wells.values()) w.update(time);
    for (const o of this.hl.children) if (o.userData.pulse) {
      const p = 1 + Math.sin(time * 5) * 0.06; o.scale.set(p, 1, p);
    }
    for (const g of this._ghosts) if (g.parent) g.position.y = 0.05 + Math.sin(time * 4) * 0.04;
    for (const r of this.ents.values()) if (r.capRing) r.capRing.rotation.y = time * 0.15;
    this._updateDeployLines();
    this._updateCamera(dt);
    this.renderer.render(this.scene, this.camera);
  }

  // ------------------------------------------------------------ helpers
  _def(defId) { try { return this.getDef(defId) || null; } catch { return null; } }
  _stats(e) {
    if (this.getStatsFn && this.state) { try { const s = this.getStatsFn(this.state, e.id); if (s) return s; } catch { /* engine may lag */ } }
    const st = this._def(e.defId)?.stats || {};
    const mod = (k) => (e.mods || []).filter((m) => m.stat === k).reduce((a, m) => a + m.amount, 0);
    return { atk: (st.atk ?? 0) + mod('atk'), maxHp: e.maxHp ?? (st.hp ?? e.hp) + mod('maxHp'), range: (st.range ?? 1) + mod('range') };
  }
  _entityFromEvent(ev) {
    return ev.entity || (this.state?.entities?.[ev.id ?? ev.entityId]) || (ev.defId ? ev : null);
  }
  _facing(owner) { return owner === 1 ? -Math.PI / 2 : Math.PI / 2; }

  _createEntity(e) {
    const def = this._def(e.defId);
    const radius = e.radius ?? def?.stats?.radius ?? 0.6;
    const group = new THREE.Group();
    group.position.set(e.x, 0, e.z);
    const key = def?.model || e.model || 'pawn';
    const model = buildModel(key, e.owner, radius, { commander: e.kind === 'commander', figure: isWallModel(key) ? 1 : FIGURE[e.kind] ?? 1 });
    model.rotation.y = this._facing(e.owner);
    group.add(model);
    const pick = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, Math.max(1.5, model.userData.height), 12), new THREE.MeshBasicMaterial({ visible: false }));
    pick.position.y = pick.geometry.parameters.height / 2;
    pick.userData.entityId = e.id;
    group.add(pick);
    const c = document.createElement('canvas'); c.width = LBL_W; c.height = LBL_H;
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const label = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true, toneMapped: false }));
    label.renderOrder = 10;
    label.center.set(0.5, 0); // anchored at its bottom edge: grows upward
    const lw = THREE.MathUtils.clamp(radius * 3.6, 2.7, 4.2) * (model.userData.wall ? 0.6 : 1); // wall segments: compact
    label.scale.set(lw, lw * (LBL_H / LBL_W), 1);
    label.position.y = model.userData.height + 0.2;
    label.visible = e.kind !== 'artifact';
    group.add(label);
    model.traverse((o) => { if (o.isMesh) { o.userData.baseColor = o.material.color.clone(); o.userData.baseEm = o.material.emissive.clone(); o.userData.baseEi = o.material.emissiveIntensity; o.userData.baseOp = o.material.opacity; } });
    this.root.add(group);
    const hp0 = e.hp ?? def?.stats?.hp ?? 1;
    const rec = { id: e.id, owner: e.owner, defId: e.defId, group, model, pick, label, canvas: c, tex, radius, phase: Math.random() * 6, hp: hp0, maxHp: hp0, atk: 0, dim: false, kind: e.kind, labelKey: '', ap: 0, maxAp: 0, showAp: false, engaged: false };
    if (e.kind === 'artifact') {
      // capture radius: a unit whose base reaches this ring contests the artifact
      const R = def?.captureRadius ?? CAPTURE_R, col = teamColor(e.owner);
      rec.capMat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.75, depthWrite: false, toneMapped: false });
      rec.capFill = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.07, depthWrite: false, toneMapped: false });
      const ring = new THREE.Group(), n = 28;
      for (let i = 0; i < n; i++) ring.add(new THREE.Mesh(new THREE.RingGeometry(R - 0.06, R + 0.06, 3, 1, (i / n) * Math.PI * 2, (Math.PI * 2 / n) * 0.5), rec.capMat));
      const fill = new THREE.Mesh(new THREE.CircleGeometry(R, 48), rec.capFill);
      ring.children.forEach((m) => (m.rotation.x = -Math.PI / 2));
      fill.rotation.x = -Math.PI / 2; fill.position.y = -0.005;
      ring.add(fill);
      ring.position.y = 0.025;
      group.add(ring);
      rec.capRing = ring; rec.capR = R;
    }
    this.ents.set(e.id, rec);
    return rec;
  }
  _removeEntity(id, keepModel = false) { // keepModel: the model now belongs to a corpse animation
    const r = this.ents.get(id); if (!r) return;
    this.root.remove(r.group);
    if (!keepModel) disposeModel(r.model);
    if (r.capRing) disposeTree(r.capRing);
    r.pick.geometry.dispose(); r.tex.dispose(); r.label.material.dispose();
    this.ents.delete(id);
  }
  // Wall segments line up with their neighbours (same def + owner); a lone one faces the enemy side.
  _orientWall(r, state) {
    if (!r.model.userData.wall || !state) return;
    let best = null, bd = r.radius * 2.6;
    for (const o of Object.values(state.entities || {})) {
      if (o.id === r.id || o.defId !== r.defId || o.owner !== r.owner) continue;
      const d = Math.hypot(o.x - r.group.position.x, o.z - r.group.position.z);
      if (d < bd) { bd = d; best = o; }
    }
    r.model.rotation.y = best ? Math.atan2(-(best.z - r.group.position.z), best.x - r.group.position.x) : this._facing(r.owner);
  }
  _drawLabel(r) {
    if (r.kind === 'artifact') return;
    const key = `${r.hp}|${r.maxHp}|${r.atk}|${r.dim}|${r.showAp ? r.ap + '/' + r.maxAp : ''}|${r.engaged}`;
    if (key === r.labelKey) return;
    r.labelKey = key;
    const g = r.canvas.getContext('2d'), W = LBL_W;
    g.clearRect(0, 0, W, LBL_H);
    const team = '#' + new THREE.Color(teamColor(r.owner)).getHexString();
    // hp bar
    const bx = 28, by = 6, bw = 200, bh = 22, frac = Math.max(0, Math.min(1, r.hp / Math.max(1, r.maxHp)));
    g.fillStyle = 'rgba(30,32,38,0.85)'; rr(g, bx - 3, by - 3, bw + 6, bh + 6, 8); g.fill();
    g.fillStyle = '#e9e6df'; rr(g, bx, by, bw, bh, 5); g.fill();
    g.fillStyle = frac > 0.34 ? team : '#e0a020'; rr(g, bx, by, Math.max(4, bw * frac), bh, 5); g.fill();
    // pills
    const pill = (x, w, bg, fg, text, icon) => {
      g.fillStyle = bg; rr(g, x, 36, w, 60, 30); g.fill();
      g.strokeStyle = 'rgba(30,32,38,0.9)'; g.lineWidth = 4; rr(g, x, 36, w, 60, 30); g.stroke();
      icon(x + 30, 66);
      g.fillStyle = fg; g.font = '800 46px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(text, x + w / 2 + 14, 68);
    };
    const sword = (x, y, c = '#f4efe4', s = 1) => { g.strokeStyle = c; g.lineWidth = 5 * s; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 10 * s, y + 12 * s); g.lineTo(x + 10 * s, y - 12 * s); g.moveTo(x - 9 * s, y - 1 * s); g.lineTo(x + 1 * s, y + 9 * s); g.stroke(); };
    const heart = (x, y) => { g.fillStyle = '#d23a2e'; g.beginPath(); g.moveTo(x, y + 12); g.bezierCurveTo(x - 20, y - 2, x - 8, y - 16, x, y - 6); g.bezierCurveTo(x + 8, y - 16, x + 20, y - 2, x, y + 12); g.fill(); };
    const showAtk = r.atk > 0 || r.kind !== 'emplacement';
    if (showAtk) { pill(14, 110, '#2a2c33', '#ffffff', String(r.atk), sword); pill(132, 110, '#ffffff', '#1d1f24', String(r.hp), heart); }
    else pill(73, 110, '#ffffff', '#1d1f24', String(r.hp), heart);
    // AP pips (active side) and the engaged badge
    const n = r.showAp ? Math.max(r.maxAp, r.ap) : 0, gap = 34, cy = 124;
    const x0 = W / 2 - ((n - 1) * gap) / 2 - (r.engaged && n ? 20 : 0);
    for (let i = 0; i < n; i++) {
      const x = x0 + i * gap, on = i < r.ap;
      g.beginPath(); g.moveTo(x, cy - 14); g.lineTo(x + 14, cy); g.lineTo(x, cy + 14); g.lineTo(x - 14, cy); g.closePath();
      g.fillStyle = on ? '#f0a400' : 'rgba(255,255,255,0.9)'; g.fill();
      g.lineWidth = 4; g.strokeStyle = on ? '#1d1f24' : '#8a8f99'; g.stroke();
    }
    if (r.engaged) {
      const x = n ? x0 + (n - 1) * gap + 44 : W / 2;
      g.fillStyle = '#c0392b'; g.beginPath(); g.arc(x, cy, 18, 0, Math.PI * 2); g.fill();
      g.lineWidth = 3; g.strokeStyle = '#fff'; g.stroke();
      sword(x, cy, '#fff', 0.75);
      g.save(); g.translate(x, cy); g.scale(-1, 1); sword(0, 0, '#fff', 0.75); g.restore();
    }
    r.label.material.opacity = r.dim ? 0.55 : 1;
    r.tex.needsUpdate = true;
  }
  _setDim(r, dim) {
    if (r.dim === dim) return;
    r.dim = dim;
    const grey = new THREE.Color(0x9a9a9a);
    r.model.traverse((o) => {
      if (!o.isMesh || !o.userData.baseColor) return;
      o.material.color.copy(o.userData.baseColor);
      if (dim) o.material.color.lerp(grey, 0.55).multiplyScalar(0.85);
    });
    r.labelKey = '';
  }
  _flash(r, color, k) { // k: 0..1 intensity, 0 restores
    const c = new THREE.Color(color);
    r.model.traverse((o) => {
      if (!o.isMesh || !o.userData.baseEm) return;
      o.material.emissive.copy(o.userData.baseEm).multiplyScalar(o.userData.baseEi).lerp(c, k);
      o.material.emissiveIntensity = 1;
      if (k === 0) { o.material.emissive.copy(o.userData.baseEm); o.material.emissiveIntensity = o.userData.baseEi; }
    });
  }
  _face(r, x, z) {
    const dx = x - r.group.position.x, dz = z - r.group.position.z;
    if (dx * dx + dz * dz > 1e-4) r.model.rotation.y = Math.atan2(dx, dz);
  }

  _updateDeployLines() {
    const st = this.state;
    this.deployLines.forEach((g, p) => {
      const r = st && st.winner == null ? this.ents.get(st.players?.[p]?.commanderId) : null;
      g.visible = !!r;
      if (r) g.position.x = r.group.position.x;
    });
  }

  // ------------------------------------------------------------ sync
  /** Reconcile meshes with state (no animation). */
  sync(state) {
    this.state = state;
    const seen = new Set();
    const list = Object.values(state.entities || {});
    for (const e of list) {
      seen.add(e.id);
      let r = this.ents.get(e.id);
      // captured artifact: rebuild in new colours; another game reusing the id: rebuild as that def
      if (r && (r.owner !== e.owner || r.defId !== e.defId)) { this._removeEntity(e.id); r = null; }
      if (!r) { r = this._createEntity(e); this._orientWall(r, state); }
      r.group.position.set(e.x, 0, e.z);
      r.group.scale.setScalar(1);
      r.model.position.set(0, 0, 0);
      const s = this._stats(e);
      r.stats = s;
      r.hp = e.hp; r.maxHp = Math.max(s.maxHp ?? e.hp, e.hp); r.atk = s.atk ?? 0; r.range = s.range ?? 1;
      r.ap = e.ap ?? 0; r.maxAp = s.ap ?? r.ap; r.showAp = mobile(e) && e.owner === state.active && state.winner == null;
      const stunned = (e.statuses || []).some((st) => st.type === 'stun');
      const exhausted = e.owner === state.active && mobile(e) && e.ap === 0;
      this._setDim(r, !!(exhausted || stunned));
    }
    for (const id of [...this.ents.keys()]) if (!seen.has(id)) this._removeEntity(id);
    // engagement: mobile enemies with atk > 0 within melee range (edge to edge)
    for (const c of [...this.links.children]) { this.links.remove(c); disposeTree(c); }
    for (const r of this.ents.values()) r.engaged = false;
    const linkMat = new THREE.MeshBasicMaterial({ color: 0xc0392b, transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false });
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
      const a = list[i], b = list[j];
      if (a.owner === b.owner || !mobile(a) || !mobile(b)) continue;
      const d = Math.hypot(a.x - b.x, a.z - b.z);
      if (d - a.radius - b.radius > MELEE + 1e-6) continue;
      const ra = this.ents.get(a.id), rb = this.ents.get(b.id);
      const aHits = (ra.stats?.atk ?? 0) > 0, bHits = (rb.stats?.atk ?? 0) > 0;
      if (bHits) ra.engaged = true;
      if (aHits) rb.engaged = true;
      if (!aHits && !bHits) continue;
      const ux = (b.x - a.x) / (d || 1), uz = (b.z - a.z) / (d || 1);
      this.links.add(groundLine([{ x: a.x + ux * a.radius * 0.85, z: a.z + uz * a.radius * 0.85 }, { x: b.x - ux * b.radius * 0.85, z: b.z - uz * b.radius * 0.85 }], 0.14, linkMat, 0.24, [0.2, 0.12]));
    }
    this.links.visible = true;
    for (const r of this.ents.values()) this._drawLabel(r);

    // wells and obstacles are rebuilt when their shape changes (another map reusing the ids)
    const wellIds = new Set();
    for (const w of state.wells || []) {
      wellIds.add(w.id);
      let api = this.wells.get(w.id);
      const sig = `${w.x},${w.z},${w.radius},${w.type}`;
      if (api && api.sig !== sig) { this.root.remove(api.group); disposeTree(api.group); api = null; }
      if (!api) { api = buildWell(w); api.sig = sig; this.wells.set(w.id, api); this.root.add(api.group); }
      if (api.owner !== w.owner) api.setOwner(w.owner ?? null);
    }
    for (const [id, api] of this.wells) if (!wellIds.has(id)) { this.root.remove(api.group); disposeTree(api.group); this.wells.delete(id); }
    const obs = new Set();
    for (const o of state.obstacles || []) {
      obs.add(o.id);
      const sig = JSON.stringify(o), old = this.props.get(o.id);
      if (old?.userData.sig === sig) continue;
      if (old) { this.root.remove(old); disposeTree(old); }
      const seed = typeof o.id === 'number' ? o.id + 1 : String(o.id).length * 13 + Math.round((o.x ?? o.x1 ?? 0) * 7 + (o.z ?? o.z1 ?? 0) * 3);
      let g;
      if (o.shape === 'wall') g = buildWall(o, seed);
      else { g = new THREE.Group(); g.position.set(o.x, 0, o.z); g.add(buildProp(o.prop, o.radius, seed, o.rot ?? null)); }
      g.userData.sig = sig;
      this.root.add(g); this.props.set(o.id, g);
    }
    for (const [id, g] of this.props) if (!obs.has(id)) { this.root.remove(g); disposeTree(g); this.props.delete(id); }
    this.setHighlights(this.highlights);
  }

  // ------------------------------------------------------------ events
  /**
   * Animate events; resolves after the final sync(state). Events are played in groups (_groups):
   * an attack with its hits, an area effect with every hit it caused, consecutive hits / deaths /
   * spawns / pushes play together rather than one by one.
   */
  play(events, state) {
    const seq = ++this._playSeq;
    this._queue = this._queue.then(async () => {
      this._curSeq = seq;
      this._playState = state || this.state;
      if (events?.length) this.links.visible = false; // stale while things move; rebuilt by sync
      const groups = this._groups(events || []);
      for (let i = 0; i < groups.length;) {
        // A run of area effects (e.g. several end-of-turn auras) that touch different units plays
        // together, slightly staggered, instead of one after another.
        const batch = [groups[i]], ids = new Set(groups[i].list.map(GID));
        let j = i + 1;
        if (groups[i].kind === 'area') {
          for (let k = j; ; k = j) {
            while (k < groups.length && groups[k].kind === 'one' && QUIET.has(groups[k].ev.type)) k++;
            const h = groups[k], hid = h?.list.map(GID);
            if (h?.kind !== 'area' || hid.some((x) => ids.has(x))) break;
            hid.forEach((x) => ids.add(x)); batch.push(h); j = k + 1;
          }
        }
        try {
          await Promise.all(batch.map((g, n) => (n ? sleep(this, n * 110) : Promise.resolve()).then(() => this._playGroup(g))));
        } catch (err) { console.warn('BoardView event failed', groups[i].ev, err); }
        i = j;
      }
      this._focus.clear();
      this._curSeq = seq;
      if (state) this.sync(state);
    });
    return this._queue;
  }

  _groups(events) {
    // An effect's events precede its stackResolved, which carries the source's vfx: hint them with it.
    const hint = new Map();
    let cur = null;
    for (let i = events.length - 1; i >= 0; i--) {
      const e = events[i];
      if (e.type === 'stackResolved') cur = e.vfx ?? null;
      else if (e.type === 'stackPushed') cur = null;
      else if (cur) hint.set(e, cur);
    }
    const tid = (e) => e.targetId ?? e.id;
    const out = [];
    for (let i = 0; i < events.length;) {
      const ev = events[i];
      const take = (kind, pred, from = i + 1) => {
        const list = from > i + 1 || kind === 'area' || kind === 'attack' ? [] : [ev], ids = new Set(list.map(tid));
        let j = from;
        while (j < events.length && pred(events[j], ids)) { ids.add(tid(events[j])); list.push(events[j++]); }
        out.push({ kind, ev, list, hint }); i = j;
      };
      if (ev.type === 'attackDeclared') {
        let n = 0;
        take('attack', (e) => n++ < 2 && e.type === 'damageDealt' && (e.cause ?? 'attack') === 'attack'
          && ((tid(e) === ev.targetId && (e.sourceId ?? ev.attackerId) === ev.attackerId) || (tid(e) === ev.attackerId && e.sourceId === ev.targetId)));
      } else if (ev.type === 'areaEffect') take('area', (e) => HIT.has(e.type) || POP.has(e.type) || (e.type === 'entityMoved' && e.forced));
      else if (HIT.has(ev.type)) take('hits', (e, ids) => HIT.has(e.type) && !ids.has(tid(e)) && (e.cause ?? 'effect') === (ev.cause ?? 'effect'));
      else if (POP.has(ev.type)) take('pops', (e, ids) => POP.has(e.type) && !ids.has(tid(e)));
      else if (ev.type === 'entityDied') take('deaths', (e) => e.type === 'entityDied');
      else if (ev.type === 'entitySpawned') take('spawns', (e) => e.type === 'entitySpawned');
      else if (ev.type === 'entityMoved') take('moves', (e, ids) => e.type === 'entityMoved' && !!e.forced === !!ev.forced && !ids.has(tid(e)));
      else { out.push({ kind: 'one', ev, list: [ev], hint }); i++; }
    }
    return out;
  }

  _playGroup(g) {
    switch (g.kind) {
      case 'attack': return this._attack(g.ev, g.list, g.hint);
      case 'area': return this._area(g.ev, g.list, g.hint);
      case 'hits': return this._hits(g.list, g.hint);
      case 'pops': return this._pops(g.list, g.hint);
      case 'deaths': return this._deaths(g.list);
      case 'spawns': return Promise.all(g.list.map((e) => this._spawn(e)));
      case 'moves': return Promise.all(g.list.map((e) => this._move(e)));
      default: return this._one(g.ev, g.hint);
    }
  }

  _live() { return this._curSeq > this._ffSeq; }
  _sfx(name, intensity = 1) { if (this._live()) sfx.play(name, { intensity }); }
  /** Camera shake + punch scaled to damage; hard-capped. */
  _kick(amount, { lethal = false, commander = false } = {}) {
    if (!this._live() || !this.shakeEnabled) return;
    const a = Math.min(SHAKE_CAP, 0.04 + amount * 0.03 + (lethal ? 0.14 : 0) + (commander ? 0.12 : 0));
    this._shake.amp = Math.max(this._shake.amp, a);
    if (lethal || commander || amount >= 4) this._punch = Math.max(this._punch, Math.min(0.045, 0.012 + amount * 0.003 + (lethal && commander ? 0.02 : 0)));
  }
  _chest(r, f = 0.55) { const p = r.group.position; return new THREE.Vector3(p.x, Math.max(0.5, r.model.userData.height * f), p.z); }
  _dirTo(a, b) { const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 1; return { x: dx / d, z: dz / d }; }

  /** Hit reaction for one damageDealt / healed event: label, number, flash, squash, knockback, burst. */
  _react(ev, { key = null, dir = null, k = null } = {}) {
    const r = this.ents.get(ev.targetId ?? ev.id); if (!r) return Promise.resolve();
    const heal = ev.type === 'healed', amt = ev.amount ?? 0;
    r.hp = heal ? Math.min(r.maxHp, r.hp + amt) : r.hp - amt;
    this._drawLabel(r);
    const lethal = !heal && (ev.lethal ?? r.hp <= 0), cmd = r.kind === 'commander';
    const q = k ?? Math.min(1.8, 0.5 + amt * 0.16 + (lethal ? 0.4 : 0));
    if (dir) r.lastDir = dir;
    if (this._live()) {
      const at = this._chest(r);
      if (heal) { this.vfx.impact('heal', at, 1); this._popText(r, `+${amt}`, '#1f9a45', 1); }
      else if (amt <= 0) { this._popText(r, ev.absorbed ? 'BLOCKED' : '0', '#5a6270', 0.8); this.vfx.ring(at.x, at.z, 0x6fd8ff, r.radius + 0.2, r.radius + 0.9, 260); }
      else {
        this.vfx.impact(key || 'blade', at, q, dir);
        this._popText(r, `-${amt}`, lethal ? '#9c0f08' : '#d8261a', 0.9 + Math.min(amt, 12) * 0.1 + (lethal ? 0.35 : 0));
        this._kick(amt, { lethal, commander: cmd });
        if (lethal && cmd) { this.vfx.burst(at, 0xffd23a, 3, 300); this.vfx.ring(at.x, at.z, 0xd8261a, 0.5, 5, 520, 0.3); }
      }
    }
    if (heal || amt <= 0) {
      return this._tween(260, (t) => this._flash(r, heal ? 0x40ff80 : 0x6fd8ff, (1 - t) * 0.8), ease.lin).then(() => this._flash(r, 0, 0));
    }
    const push = (r.kind === 'emplacement' || r.model.userData.wall ? 0.12 : 0.42) * Math.min(1.4, q), sq = Math.min(1, q) * (r.model.userData.wall ? 0.3 : 1);
    return this._tween(lethal ? 280 : 210, (t) => {
      this._flash(r, 0xff3020, (1 - t) * 0.95);
      const e = Math.exp(-t * 5) * Math.cos(t * 15);
      r.group.scale.set(1 + 0.14 * e * sq, 1 - 0.2 * e * sq, 1 + 0.14 * e * sq);
      const kb = t < 0.12 ? t / 0.12 : 1 - ease.inOut((t - 0.12) / 0.88);
      if (dir) r.model.position.set(dir.x * push * kb, 0, dir.z * push * kb);
      else r.model.position.x = Math.sin(t * 30) * 0.08 * (1 - t);
    }, ease.lin).then(() => { this._flash(r, 0, 0); r.model.position.set(0, 0, 0); r.group.scale.setScalar(1); });
  }

  /** A projectile from `from` to `to` (Vector3) with a per-vfx head and trail. */
  _projectile(key, from, to, { ms = 220, arc = 0.6 } = {}) {
    const V = VFX[key] || VFX.shell, long = key === 'bone' || key === 'thorn' || key === 'blade';
    this._pGeoS ??= new THREE.SphereGeometry(1, 10, 8);
    this._pGeoC ??= (() => { const g = new THREE.ConeGeometry(0.5, 2.2, 5); g.rotateX(Math.PI / 2); return g; })();
    const head = new THREE.Mesh(long ? this._pGeoC : this._pGeoS, new THREE.MeshBasicMaterial({ color: key === 'shell' ? 0x2a2826 : key === 'blade' ? 0x5d6b7c : V.c, toneMapped: false }));
    head.scale.setScalar(key === 'shell' ? 0.2 : long ? 0.2 : key === 'heal' ? 0.18 : 0.28);
    this.fx.add(head);
    const p = new THREE.Vector3(), prev = from.clone();
    return this._tween(ms, (t) => {
      p.lerpVectors(from, to, t); p.y += Math.sin(t * Math.PI) * arc;
      if (long) head.lookAt(p.clone().add(p.clone().sub(prev)));
      head.position.copy(p); prev.copy(p);
      if (this._live() && t < 1) this.vfx.trail(key, p);
    }, ease.lin).then(() => { this.fx.remove(head); head.material.dispose(); });
  }

  async _attack(ev, hits, hint) {
    const a = this.ents.get(ev.attackerId), d = this.ents.get(ev.targetId);
    const tid = (e) => e.targetId ?? e.id;
    const main = hits.find((h) => tid(h) === ev.targetId), back = hits.find((h) => tid(h) === ev.attackerId);
    if (!a || !d) return this._hits(hits, hint);
    this._focus.add(a.id); this._focus.add(d.id);
    const ap = a.group.position.clone(), dp = d.group.position.clone();
    this._face(a, dp.x, dp.z);
    if (a.kind !== 'emplacement' && a.kind !== 'commander') this._face(d, ap.x, ap.z);
    const dist = Math.hypot(dp.x - ap.x, dp.z - ap.z), gap = dist - a.radius - d.radius, u = this._dirTo(ap, dp);
    const ranged = ev.ranged ?? ((a.range ?? 1) > MELEE || gap > MELEE + 0.2);
    const key = vfxKey(ev.vfx ?? main?.vfx, null, ranged ? 'shell' : 'blade');
    const sound = (k, n) => this._sfx(k === 'blade' ? 'blade' : k === 'shell' ? n : VFX[k]?.sound ?? n, 1);
    const tasks = [];
    if (!ranged) {
      const reach = Math.max(0, Math.min(0.9, gap + 0.25)), lean = 0.3;
      await this._tween(95, (t) => a.model.position.set(-u.x * lean * t, 0.12 * t, -u.z * lean * t), ease.out); // wind-up
      await this._tween(70, (t) => {
        a.group.position.set(ap.x + u.x * reach * t, 0, ap.z + u.z * reach * t);
        a.model.position.set(-u.x * lean * (1 - t), 0.12 * (1 - t), -u.z * lean * (1 - t));
      }, ease.in);
      sound(key, 'hit'); this._sfx('hit', 0.8);
      if (this._live() && key === 'blade') this.vfx.slash(this._chest(d, 0.5), 0x6a7a90, 1.3 + d.radius, 170, Math.atan2(u.z, u.x) + 0.6);
      if (main) tasks.push(this._react(main, { key, dir: u }));
      const lethal = main && (main.lethal ?? d.hp <= 0);
      await sleep(this, lethal ? (d.kind === 'commander' ? 180 : 110) : 55); // hit-stop
      tasks.push(this._tween(170, (t) => a.group.position.set(ap.x + u.x * reach * (1 - t), 0, ap.z + u.z * reach * (1 - t)), ease.out).then(() => a.model.position.set(0, 0, 0)));
      if (back) {
        await sleep(this, 30);
        const bk = vfxKey(back.vfx, null, 'blade');
        tasks.push(this._tween(150, (t) => d.model.position.set(-u.x * 0.35 * Math.sin(t * Math.PI), 0, -u.z * 0.35 * Math.sin(t * Math.PI)), ease.out));
        sound(bk, 'hit');
        tasks.push(this._react(back, { key: bk, dir: { x: -u.x, z: -u.z } }));
      }
    } else {
      const from = new THREE.Vector3(ap.x + u.x * a.radius * 0.9, Math.max(0.6, a.model.userData.height * 0.62), ap.z + u.z * a.radius * 0.9);
      const to = this._chest(d, 0.5);
      if (this._live()) this.vfx.muzzle(key, from, u);
      sound(key, 'shot');
      tasks.push(this._tween(170, (t) => { const s = Math.sin(Math.min(1, t * 2.5) * Math.PI) * (1 - t); a.model.position.set(-u.x * 0.22 * s, 0, -u.z * 0.22 * s); }, ease.lin));
      if (key === 'lightning') { if (this._live()) this.vfx.bolt(from, to, { width: 0.26, forks: 1 }); await sleep(this, 90); }
      else await this._projectile(key, from, to, { ms: THREE.MathUtils.clamp(100 + dist * 8, 130, 240), arc: key === 'shell' || key === 'plague' ? Math.min(3, dist * 0.14) : Math.min(1, dist * 0.04) });
      if (key !== 'shell') this._sfx('hit', 0.6);
      if (main) tasks.push(this._react(main, { key, dir: u }));
      if (back) tasks.push(this._react(back, { key: vfxKey(back.vfx, null, 'blade'), dir: { x: -u.x, z: -u.z } }));
    }
    await Promise.all(tasks);
    a.model.position.set(0, 0, 0); d.model.position.set(0, 0, 0);
  }

  async _area(ev, list, hint) {
    const key = vfxKey(ev.vfx ?? hint.get(ev), ev.tint, 'arcane');
    const legacy = ev.tint != null && !(typeof ev.tint === 'string' && /^[a-z]+$/.test(ev.tint)); // explicit colour
    const col = legacy ? colorOf(ev.tint) : new THREE.Color(VFX[key].c);
    const p = { x: ev.x, z: ev.z, radius: ev.radius ?? 2, angle: coneRad(ev.angle ?? 60), length: ev.length ?? 6, width: ev.width ?? 1.5, dir: dirAngle(ev.dir) };
    const shape = ev.shape || 'circle';
    const tid = (e) => e.targetId ?? e.id;
    const hitEvs = list.filter((e) => HIT.has(e.type)), targets = hitEvs.map((e) => this.ents.get(tid(e))).filter(Boolean);
    let land = 0;
    if (this._live()) {
      // the footprint flashes briefly so the shape of what was hit stays readable
      const M = (o) => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: o, depthWrite: false, toneMapped: false });
      const g = new THREE.Group();
      g.add(shapeMesh(shape, { ...p, angle: ev.angle ?? 60 }, M(0.3)), outlineMesh(shape, { ...p, angle: ev.angle ?? 60 }, M(0.9), 0.16));
      this.vfx.fill(g, 560, 0.32);
      land = this.vfx.area(key, { shape, ...p }, targets.map((r) => this._chest(r, 0.6)));
      this._sfx(VFX[key].sound, 1 + Math.min(0.6, targets.length * 0.12));
      if (key === 'shell' || key === 'lightning' || key === 'fire') this._kick(2 + targets.length);
    }
    await sleep(this, Math.max(land, 140));
    const origin = shape === 'circle' ? { x: p.x, z: p.z } : null, along = shape === 'circle' ? null : { x: Math.cos(p.dir), z: Math.sin(p.dir) };
    await Promise.all([this._hits(hitEvs, hint, { area: key, origin, along, quiet: true }), this._pops(list.filter((e) => POP.has(e.type)), hint, true)]);
    const moves = list.filter((e) => e.type === 'entityMoved');
    if (moves.length) await Promise.all(moves.map((e) => this._move(e)));
    else await sleep(this, 60);
  }

  async _hits(list, hint, o = {}) {
    const tasks = [];
    let snd = null, n = 0;
    for (const ev of list) {
      const id = ev.targetId ?? ev.id, r = this.ents.get(id); if (!r) continue;
      const heal = ev.type === 'healed', cause = ev.cause ?? (ev.sourceId == null ? 'effect' : 'effect');
      const key = heal ? 'heal' : cause === 'collision' ? 'collision'
        : vfxKey(ev.vfx ?? hint.get(ev) ?? o.area, null, { attack: 'blade', burn: 'fire', fatigue: 'arcane', strike: 'blade' }[cause] ?? 'arcane');
      const src = ev.sourceId != null && ev.sourceId !== id ? this.ents.get(ev.sourceId) : null;
      const pos = r.group.position;
      const dir = o.along || (o.origin ? this._dirTo(o.origin, pos) : src ? this._dirTo(src.group.position, pos) : null);
      n++; snd ??= key === 'collision' ? 'collision' : heal ? 'heal' : key;
      if (key === 'collision') {
        if (this._live()) { this.vfx.emit('dust', 6, this._chest(r, 0.2), { spread: 0.4, out: 3, up: [0.5, 1.5], color: 0xb8ad98, color2: 0xe0dacd }); this.vfx.emit('shard', 5, this._chest(r, 0.4), { out: 4, up: [2, 5], color: [0x8a857a, 0x6b4b30] }); }
        tasks.push(this._react(ev, { key: 'blade', dir }));
      } else if (!o.area && src && (cause === 'effect' || heal) && PROJ.has(key)) {
        const from = this._chest(src, 0.75), to = this._chest(r, 0.5);
        if (key === 'lightning') tasks.push((async () => { if (this._live()) this.vfx.bolt(from, to, { width: 0.26 }); await sleep(this, 80); return this._react(ev, { key, dir }); })());
        else tasks.push(this._projectile(key, from, to, { ms: THREE.MathUtils.clamp(120 + from.distanceTo(to) * 9, 160, 300), arc: Math.min(2, from.distanceTo(to) * 0.12) }).then(() => this._react(ev, { key, dir })));
      } else {
        if (cause === 'strike' && this._live()) this.vfx.slash(this._chest(r, 0.5), VFX.blade.dark, 1.8, 170, Math.random() * 2);
        tasks.push(this._react(ev, { key, dir }));
      }
    }
    if (snd && !o.quiet) this._sfx(snd === 'collision' || snd === 'heal' ? snd : VFX[snd]?.sound ?? 'hit', 0.8 + Math.min(0.8, n * 0.15));
    await Promise.all(tasks);
  }

  async _pops(list, hint, quiet = false) {
    let any = false;
    for (const ev of list) {
      const r = this.ents.get(ev.targetId ?? ev.id); if (!r) continue;
      any = true;
      let text, color = '#3a3f8f';
      if (ev.type === 'apChanged') {
        r.ap = ev.ap ?? r.ap; r.labelKey = ''; this._drawLabel(r);
        const amt = ev.amount ?? 0; text = `${amt >= 0 ? '+' : ''}${amt} AP`; color = '#b07800';
      } else if (ev.type === 'statusApplied') { const st = String(ev.status ?? ev.statusType ?? ev.kind ?? ev.name ?? 'status'); text = ({ root: 'ROOTED', stun: 'STUNNED', burn: 'BURNING', shield: 'SHIELDED' }[st] ?? st.toUpperCase()); }
      else {
        const amt = ev.amount ?? ev.mod?.amount ?? 0;
        text = `${amt >= 0 ? '+' : ''}${amt} ${String(ev.stat ?? ev.mod?.stat ?? '').toUpperCase()}`;
        if ((ev.stat ?? ev.mod?.stat) === 'atk') { r.atk += amt; this._drawLabel(r); }
      }
      this._popText(r, text, color, 0.75);
      const v = ev.vfx ?? hint.get(ev);
      if (v && this._live() && !quiet) this.vfx.impact(vfxKey(v), this._chest(r), 0.5);
    }
    if (any) await sleep(this, 160);
  }

  async _deaths(list) {
    let big = false;
    for (const ev of list) {
      const r = this.ents.get(ev.id); if (!r) continue;
      const ud = r.model.userData, cmd = r.kind === 'commander';
      big ||= cmd;
      if (this._live()) {
        const m = ud.matter;
        const variant = m === 'bone' || m === 'glass' ? 'shatter' : m === 'spirit' ? 'dissolve' : m === 'beast' || m === 'flesh' ? 'fall' : 'crumble';
        const away = r.lastDir || { x: Math.cos(r.phase), z: Math.sin(r.phase) };
        r.group.updateMatrixWorld(true);
        this.vfx.corpse(r.model, { variant, away, colors: debrisColors(ud.key), height: ud.height, radius: r.radius, big: cmd });
        if (cmd) { const at = this._chest(r); this.vfx.glow(at, 0xffd23a, 5, 420, 0.6); this.vfx.ring(at.x, at.z, teamColor(r.owner), 1, 7, 700, 0.3); this.vfx.emit('star', 16, at, { spread: 0.5, out: 7, up: [2, 6], color: [0xffd23a, teamColor(r.owner)] }); this._kick(10, { lethal: true, commander: true }); }
        this._removeEntity(ev.id, true);
      } else this._removeEntity(ev.id);
    }
    if (list.length) this._sfx('death', big ? 2 : 0.9 + Math.min(0.6, list.length * 0.2));
    await sleep(this, big ? 420 : 170);
  }

  async _spawn(ev) {
    const e = this._entityFromEvent(ev);
    if (!e || e.x == null) return;
    const r = this.ents.get(e.id) || this._createEntity(e);
    this._orientWall(r, this._playState);
    this._drawLabel(r);
    const wall = r.model.userData.wall, h = r.model.userData.height, col = teamColor(e.owner);
    this._sfx('spawn', wall ? 0.8 : 0.6);
    if (wall) {
      if (this._live()) this.vfx.emit('dust', 5, { x: e.x, y: 0.2, z: e.z }, { spread: r.radius, out: 2, up: [0.3, 1], color: 0xb8ad98, color2: 0xe0dacd });
      await this._tween(300, (t) => { r.model.position.y = -h * (1 - t); }, ease.back);
      return;
    }
    await this._tween(260, (t) => { r.model.position.y = 3 * (1 - t); r.group.scale.setScalar(0.6 + 0.4 * t); }, ease.back);
    if (this._live()) {
      this.vfx.ring(e.x, e.z, col, r.radius * 0.8, r.radius * 2.6, 420, 0.2, 0.05, 0.7);
      this.vfx.emit('dust', 6, { x: e.x, y: 0.15, z: e.z }, { spread: r.radius * 0.8, out: 2.5, up: [0.2, 0.8], color: 0xcfc6b4, color2: 0xece8e0 });
      this.vfx.emit('mote', 8, { x: e.x, y: 0.3, z: e.z }, { spread: r.radius, up: [1.5, 3.5], color: col });
    }
  }

  async _move(ev) {
    const r = this.ents.get(ev.id); if (!r || !ev.to) return;
    const from = ev.from || { x: r.group.position.x, z: r.group.position.z };
    if (ev.teleport) {
      const tc = this._chest(r, 0.5);
      if (this._live()) { this.vfx.impact('arcane', tc, 0.8); this.vfx.ring(from.x, from.z, VFX.water.c, r.radius * 2, 0.2, 200); }
      this._sfx('wind', 0.6);
      await this._tween(110, (t) => { r.group.scale.set(1 - 0.7 * t, 1 + 0.6 * t, 1 - 0.7 * t); }, ease.in);
      r.group.position.set(ev.to.x, 0, ev.to.z);
      if (this._live()) { this.vfx.impact('arcane', { x: ev.to.x, y: tc.y, z: ev.to.z }, 0.8); this.vfx.ring(ev.to.x, ev.to.z, VFX.water.c, 0.2, r.radius * 2.4, 260); }
      await this._tween(150, (t) => r.group.scale.set(0.3 + 0.7 * t, 1.6 - 0.6 * t, 0.3 + 0.7 * t), ease.back);
      r.group.scale.setScalar(1);
      return;
    }
    const pts = ev.path?.length >= 2 ? ev.path : [from, ev.to];
    const cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z));
    const L = cum[cum.length - 1] || 1e-6;
    const walker = !r.model.userData.bob;
    let seg = -1, step = 0;
    await this._tween(THREE.MathUtils.clamp(120 + L * 45, 200, 560), (t) => {
      const d = t * L;
      let i = 1;
      while (i < pts.length - 1 && cum[i] < d) i++;
      const a = pts[i - 1], b = pts[i], f = (d - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1);
      if (i !== seg && !ev.forced) { seg = i; this._face(r, b.x, b.z); }
      const y = ev.forced ? 0 : walker ? Math.abs(Math.sin(d * Math.PI / 0.9)) * 0.12 : Math.sin(t * Math.PI) * 0.3;
      r.group.position.set(a.x + (b.x - a.x) * f, y, a.z + (b.z - a.z) * f);
      if (this._live() && (ev.forced || walker) && Math.floor(d / (ev.forced ? 0.35 : 0.9)) > step) {
        step = Math.floor(d / (ev.forced ? 0.35 : 0.9));
        this.vfx.emit('dust', ev.forced ? 2 : 1, { x: r.group.position.x, y: 0.1, z: r.group.position.z }, { spread: r.radius * 0.5, up: [0.2, 0.8], color: 0xd6cfc0, color2: 0xefebe4, scale: ev.forced ? 0.9 : 0.6, alpha: 0.4 });
      }
    }, ev.forced ? ease.out : ease.inOut);
    r.group.position.set(ev.to.x, 0, ev.to.z);
  }

  async _one(ev) {
    switch (ev.type) {
      case 'cardPlayed': this._sfx('card'); return;
      case 'turnStarted': this._sfx('turn', 0.8); return;
      case 'artifactCaptured': {
        let r = this.ents.get(ev.id);
        const e = this._playState?.entities?.[ev.id];
        if (r && e) { this._removeEntity(ev.id); r = this._createEntity({ ...e, owner: ev.owner }); }
        if (!r) return;
        const p = r.group.position, col = teamColor(ev.owner);
        this._capture(p.x, p.z, r.capR ?? CAPTURE_R, col);
        this._popText(r, 'CAPTURED', '#' + new THREE.Color(col).getHexString(), 0.8);
        await this._tween(520, (t) => {
          const k = Math.sin(t * Math.PI);
          r.capRing?.scale.setScalar(1 + 0.12 * k);
          if (r.capMat) r.capMat.opacity = 0.75 + 0.25 * k;
          if (r.capFill) r.capFill.opacity = 0.07 + 0.25 * k;
          this._flash(r, col, k * 0.7);
        }, ease.lin);
        this._flash(r, 0xffffff, 0);
        return;
      }
      case 'fatigue': {
        const cid = this._playState?.players?.[ev.player]?.commanderId;
        const r = cid && this.ents.get(cid); if (!r) return;
        this._popText(r, 'FATIGUE', '#6a4c9c', 0.8);
        if (this._live()) this.vfx.impact('arcane', this._chest(r), 0.8);
        await sleep(this, 220);
        return;
      }
      case 'wellCaptured': {
        const w = this.wells.get(ev.wellId); if (!w) return;
        w.setOwner(ev.owner ?? null);
        if (ev.owner != null) this._capture(w.group.position.x, w.group.position.z, w.radius ?? 2.5, teamColor(ev.owner));
        await this._tween(200, (t) => w.pulse(t), ease.out);
        return;
      }
      default: return; // phaseChanged, manaChanged, stack*, gameOver: HUD's job
    }
  }
  _capture(x, z, R, col) {
    this._sfx('capture');
    if (!this._live()) return;
    this.vfx.ring(x, z, col, 0.4, R * 1.3, 520, 0.3, 0.06, 0.9);
    this.vfx.column(x, z, col, Math.min(1.4, R * 0.5), 5, 620, 0.3);
    this.vfx.emit('mote', 18, { x, y: 0.3, z }, { spread: R * 0.6, up: [2, 5], color: [col, 0xffffff] });
    this.vfx.emit('star', 8, { x, y: 1, z }, { spread: 0.6, out: 4, up: [1, 3], color: col });
  }

  _popText(r, text, color, size) {
    if (!this._live()) return;
    const sp = textSprite(text, color, 72);
    sp.scale.multiplyScalar(size * 0.9);
    const base = sp.scale.clone(), drift = (Math.random() - 0.5) * 0.6;
    // Anchored where the hp label is, shifted up in screen space by the label's height so it never covers it
    // (a world-space offset would be foreshortened by the camera pitch).
    const h = r.model.userData.height + (r.label.visible ? 0.2 : 0.9);
    const now = performance.now(), n = (r.popN = now - (r.popT ?? -1e9) < 400 ? (r.popN ?? 0) + 1 : 0);   // simultaneous pops stack up
    r.popT = now;
    sp.center.set(0.5, -((r.label.visible ? r.label.scale.y + 0.08 : 0) + n * 0.8) / base.y);
    sp.position.set(r.group.position.x, h, r.group.position.z);
    this.vfx.add(sp, 780, (t) => {
      sp.position.y = h + (1 - (1 - t) ** 2) * 1.3;
      sp.position.x = r.group.position.x + drift * t;
      const pop = t < 0.1 ? 0.5 + (t / 0.1) * 0.9 : t < 0.22 ? 1.4 - ((t - 0.1) / 0.12) * 0.4 : 1;
      sp.scale.set(base.x * pop, base.y * pop, 1);
      sp.material.opacity = t < 0.65 ? 1 : 1 - (t - 0.65) / 0.35;
    }, { done: () => sp.material.map.dispose() });
  }

  // ------------------------------------------------------------ picking
  /** pick(mouseEvent) -> { point:{x,z}|null, entityId|null } */
  pick(ev) {
    const rect = this.canvas.getBoundingClientRect();
    const ndc = new THREE.Vector2(((ev.clientX - rect.left) / rect.width) * 2 - 1, -((ev.clientY - rect.top) / rect.height) * 2 + 1);
    this._raycaster.setFromCamera(ndc, this.camera);
    const hits = this._raycaster.intersectObjects([...this.ents.values()].map((r) => r.pick), false);
    const p = new THREE.Vector3();
    const ok = this._raycaster.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), p);
    // A tall mini in front can cover the base of one behind it: prefer the entity whose base the
    // ground point falls inside, else the nearest hit along the ray.
    let entityId = hits.length ? hits[0].object.userData.entityId : null;
    if (ok) {
      let best = Infinity;
      for (const r of this.ents.values()) {
        const d = Math.hypot(r.group.position.x - p.x, r.group.position.z - p.z) - r.radius;
        if (d < 0.15 && d < best) { best = d; entityId = r.id; }
      }
    }
    return { point: ok ? { x: p.x, z: p.z } : null, entityId };
  }

  // ------------------------------------------------------------ highlights
  /**
   * setHighlights({ selectedId, moveRing:{x,z,radius}, rangeRing:{x,z,radius}, rangeRings:[{x,z,radius}],
   *                 targets:[ids], invalid:[{id, code:'range'|'los'|'guard'|'engaged'}],
   *                 area:{spec,origin:{x,z},point:{x,z}},
   *                 ghost:{defId,x,z,valid,rot?}, ghosts:[{defId,x,z,valid,rot?}],
   *                 reach:{cells:[{x,z}], step},          // reachable-ground hint (squares of side `step`)
   *                 path:{points:[{x,z}], ok, label?},     // movement polyline with a cost label at its end
   *                 sight:{from:{x,z}, to:{x,z}, cut:{x,z}|null},   // line of sight; red and cut when blocked
   *                 deployZone:{owner, x},  // legal deploy half: tint from x to the owner's back edge
   *                 hoverId,                // hovered entity (large walls in front of it fade, like selectedId/targets)
   *                 passive:[{x, z, radius, side:'ally'|'enemy'|'any'|'capture', label?, labelOnly?}] })
   *                   // passive areas (auras, trigger `within`, self-centred turn areas, artifact capture)
   *                   // of a placement ghost or a hovered/selected entity: thin dashed tinted rings at
   *                   // exactly `radius` from the centre (a base touching the ring is inside), with a
   *                   // small label each. `labelOnly`: the ring already exists (an artifact's capture ring).
   * Any field may be omitted/null. Replaces the previous highlight set. `rot` = model yaw (walls: along the line).
   */
  setHighlights(h = {}) {
    this.highlights = h || {};
    for (const c of [...this.hl.children]) { this.hl.remove(c); if (!c.userData.ghost) disposeTree(c); }
    const M = (color, opacity) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, toneMapped: false });
    // drawn over props and minis (renderOrder below labels): paths and sight lines must stay readable
    const top = (o) => { o.traverse((c) => { if (c.material) { c.material.depthTest = false; c.renderOrder = 6; } }); return o; };
    const ring = (x, z, r, w, mat, dashed = 0, y = 0.06) => {
      const g = new THREE.Group();
      if (dashed) {
        const n = Math.max(12, Math.round(r * dashed));
        for (let i = 0; i < n; i++) g.add(new THREE.Mesh(new THREE.RingGeometry(r - w / 2, r + w / 2, 4, 1, (i / n) * Math.PI * 2, (Math.PI * 2 / n) * 0.55), mat));
      } else g.add(new THREE.Mesh(new THREE.RingGeometry(r - w / 2, r + w / 2, 72), mat));
      g.children.forEach((m) => (m.rotation.x = -Math.PI / 2));
      g.position.set(x, y, z);
      this.hl.add(g);
      return g;
    };
    const disc = (x, z, r, mat, y = 0.035) => {
      const m = new THREE.Mesh(new THREE.CircleGeometry(r, 64), mat);
      m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); this.hl.add(m); return m;
    };
    const cross = (x, z, size, mat, y = 0.09) => {
      const g = new THREE.Group();
      for (const a of [Math.PI / 4, -Math.PI / 4]) {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size * 0.22), mat);
        m.rotation.set(-Math.PI / 2, 0, a); g.add(m);
      }
      g.position.set(x, y, z); this.hl.add(g); return g;
    };
    if (h.deployZone && Number.isFinite(h.deployZone.x)) {
      const { owner, x } = h.deployZone, back = owner === 0 ? FIELD.minX : FIELD.maxX;
      const w = Math.abs(x - back), col = teamColor(owner);
      if (w > 1e-3) {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(w, FIELD.maxZ - FIELD.minZ), M(col, 0.085));
        m.rotation.x = -Math.PI / 2; m.position.set((x + back) / 2, 0.026, 0); this.hl.add(m);
      }
      this.hl.add(groundLine([{ x, z: FIELD.minZ }, { x, z: FIELD.maxZ }], 0.16, M(col, 0.85), 0.033));
    }
    if (h.reach?.cells?.length) {
      const st = h.reach.step, half = st / 2, pos = new Float32Array(h.reach.cells.length * 18);
      h.reach.cells.forEach((c, i) => {
        const x0 = c.x - half, x1 = c.x + half, z0 = c.z - half, z1 = c.z + half, o = i * 18;
        pos.set([x0, 0, z0, x0, 0, z1, x1, 0, z1, x0, 0, z0, x1, 0, z1, x1, 0, z0], o);
      });
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const m = new THREE.Mesh(geo, M(0x2f6fd6, 0.13)); m.position.y = 0.03; this.hl.add(m);
    }
    if (h.moveRing) {
      const { x, z, radius } = h.moveRing;
      if (!h.reach) disc(x, z, radius, M(0x2f6fd6, 0.1));
      ring(x, z, radius, 0.1, M(0x2f6fd6, h.reach ? 0.45 : 0.85), h.reach ? 2.5 : 0);
    }
    for (const rr2 of [h.rangeRing, ...(h.rangeRings || [])]) {
      if (!rr2) continue;
      ring(rr2.x, rr2.z, rr2.radius, 0.12, M(0x2b2f38, 0.7), 2.2, 0.065);
    }
    if (h.selectedId != null && this.ents.has(h.selectedId)) {
      const r = this.ents.get(h.selectedId), p = r.group.position;
      ring(p.x, p.z, r.radius + 0.3, 0.16, M(0x1b1e24, 0.95)).userData.pulse = true;
      ring(p.x, p.z, r.radius + 0.55, 0.06, M(0x1b1e24, 0.5), 6);
    }
    for (const tid of h.targets || []) {
      const r = this.ents.get(tid); if (!r) continue;
      const p = r.group.position, g = ring(p.x, p.z, r.radius + 0.35, 0.2, M(0xf0a400, 0.95));
      g.userData.pulse = true;
      for (let i = 0; i < 4; i++) {
        const tick = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.55), M(0xf0a400, 0.95));
        const a = (i * Math.PI) / 2 + Math.PI / 4, rr2 = r.radius + 0.7;
        tick.rotation.set(-Math.PI / 2, 0, -a + Math.PI / 2);
        tick.position.set(Math.cos(a) * rr2, 0, Math.sin(a) * rr2);
        g.add(tick);
      }
    }
    for (const bad of h.invalid || []) {
      const r = this.ents.get(bad.id); if (!r) continue;
      const p = r.group.position, col = BAD[bad.code] ?? 0x8a8f99, mat = M(col, 0.9);
      ring(p.x, p.z, r.radius + 0.3, 0.12, mat, 5);
      cross(p.x + (r.radius + 0.45) * 0.7, p.z + (r.radius + 0.45) * 0.7, 0.5, mat);
    }
    if (h.area?.spec) {
      const { spec, origin, point } = h.area;
      const o = origin || point, pt = point || origin;
      if (o && pt) {
        const shape = spec.shape || 'circle';
        const p = shape === 'circle'
          ? { x: pt.x, z: pt.z, radius: spec.radius }
          : { x: o.x, z: o.z, angle: spec.angle, length: spec.length, width: spec.width, dir: Math.atan2(pt.z - o.z, pt.x - o.x) };
        const fill = shapeMesh(shape, p, M(0xff6a1a, 0.22)); fill.position.y = 0.045; this.hl.add(fill);
        const edge = outlineMesh(shape, p, M(0xe0500a, 0.9), 0.14); edge.position.y = 0.055; this.hl.add(edge);
        if (shape === 'circle') disc(pt.x, pt.z, 0.15, M(0xe0500a, 0.9), 0.06);
      }
    }
    if (h.path?.points?.length >= 2) {
      const pts = h.path.points, col = h.path.ok === false ? 0xd83030 : 0x2f6fd6, mat = M(col, 0.95);
      this.hl.add(top(groundLine(pts, 0.14, mat, 0.08)));
      for (const q of pts.slice(1, -1)) top(disc(q.x, q.z, 0.14, mat, 0.085));
      if (h.path.label) {
        const end = pts[pts.length - 1], sp = textSprite(h.path.label, h.path.ok === false ? '#b0301f' : '#1d3f8a', 56);
        sp.scale.multiplyScalar(1.0); sp.position.set(end.x, 0.6, end.z); sp.center.set(0.5, -0.4);
        this.hl.add(sp);
      }
    }
    if (h.sight?.from && h.sight?.to) {
      const { from, to, cut } = h.sight;
      if (cut) {
        const red = M(0xd83030, 0.95);
        this.hl.add(top(groundLine([from, cut], 0.12, red, 0.09)));
        this.hl.add(top(groundLine([cut, to], 0.08, M(0xd83030, 0.45), 0.09, [0.3, 0.25])));
        top(cross(cut.x, cut.z, 0.9, red, 0.1));
      } else this.hl.add(top(groundLine([from, to], 0.12, M(0x2fa84f, 0.9), 0.09)));
    }
    if (h.passive?.length) this._passiveRings(h.passive, M);
    const ghosts = h.ghosts || (h.ghost && h.ghost.x != null ? [h.ghost] : []);
    const owner = this.state?.active ?? 0;
    ghosts.forEach((gh, i) => {
      const def = this._def(gh.defId);
      const radius = def?.stats?.radius ?? 0.6;
      const key = `${gh.defId}|${owner}`;
      let m = this._ghosts[i];
      if (!m || m.userData.key !== key) {
        if (m) disposeModel(m);
        const mk = def?.model || 'pawn';
        m = buildModel(mk, owner, radius, { commander: def?.kind === 'commander', figure: isWallModel(mk) ? 1 : FIGURE[def?.kind] ?? 1 });
        m.userData.key = key; m.userData.ghost = true;
        m.traverse((o) => { if (o.isMesh) { o.material.transparent = true; o.material.opacity = 0.5; o.material.depthWrite = false; o.castShadow = false; } });
        this._ghosts[i] = m;
      }
      const col = gh.valid === false ? 0xd83030 : 0x2fa84f;
      m.traverse((o) => { if (o.isMesh) { o.material.emissive.setHex(col); o.material.emissiveIntensity = 0.35; } });
      m.rotation.y = gh.rot ?? this._facing(owner);
      m.position.set(gh.x, 0.05, gh.z);
      this.hl.add(m);
      disc(gh.x, gh.z, radius + 0.15, M(col, 0.18));
      ring(gh.x, gh.z, radius + 0.15, 0.12, M(col, 0.9));
    });
  }

  // Thin dashed rings (+ a very faint disc) for passive areas, labelled on the ring's far side as
  // seen from the camera. Rings sharing a centre and radius interleave their dashes so both tints
  // show, and their labels stack.
  _passiveRings(list, M) {
    this._pGeo ??= new Map(); this._pLbl ??= new Map();
    const geo = (r, n, phase) => {
      const k = `${r}|${n}|${phase}`;
      let g = this._pGeo.get(k);
      if (!g) { g = dashedRingGeo(r, 0.075, n, phase == null ? 0.55 : 0.4, phase ?? 0); g.userData.shared = true; this._pGeo.set(k, g); }
      return g;
    };
    const used = new Map(); // one sprite object per use: the same label may show on two rings
    const lbl = (text, color) => {
      const u = used.get(text + color) ?? 0; used.set(text + color, u + 1);
      const k = `${text}|${color}|${u}`;
      let sp = this._pLbl.get(k);
      if (!sp) { sp = textSprite(text, color, 64); sp.userData.ghost = true; sp.scale.multiplyScalar(0.95); this._pLbl.set(k, sp); }
      return sp;
    };
    // Labels form a small legend column just right (on screen) of each centre's outermost ring,
    // at ground level, so they stay clear of the minis' hp labels above their heads.
    const rx = Math.sin(this.cam.yaw), rz = -Math.cos(this.cam.yaw);
    const groups = new Map(), centres = new Map();
    for (const p of list) {
      if (!(p.radius > 0) || !Number.isFinite(p.x) || !Number.isFinite(p.z)) continue;
      const ck = `${p.x.toFixed(2)}|${p.z.toFixed(2)}`, k = `${ck}|${p.radius}`;
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(p);
      if (!centres.has(ck)) centres.set(ck, []);
      centres.get(ck).push(p);
    }
    for (const ps of groups.values()) {
      const { x, z, radius: r } = ps[0];
      const n = Math.max(16, Math.round(r * 7)), drawn = ps.filter((p) => !p.labelOnly);
      drawn.forEach((p, i) => {
        const c = (PASSIVE[p.side] || PASSIVE.any).ring;
        const m = new THREE.Mesh(drawn.length > 1 ? geo(r, n, i / drawn.length) : geo(r, n, null), M(c, 0.95));
        m.rotation.x = -Math.PI / 2; m.position.set(x, 0.07 + i * 0.002, z); m.renderOrder = 2;
        this.hl.add(m);
        const f = new THREE.Mesh(new THREE.CircleGeometry(r, 64), M(c, 0.035));
        f.rotation.x = -Math.PI / 2; f.position.set(x, 0.032, z); this.hl.add(f);
      });
    }
    // Legend placement: right of the outermost ring, else left (slid toward / away from the camera
    // if that clears things), else above its far side. A spot must keep the column inside the
    // middle of the screen (the HUD panels hug the edges) and off the minis' hp / stat labels;
    // if none is clear, the one overlapping them least wins.
    const fx = -Math.cos(this.cam.yaw), fz = -Math.sin(this.cam.yaw);
    const cam = this.camera; cam.updateMatrixWorld();
    const camR = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), camU = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1);
    const v3 = new THREE.Vector3(), W = this.canvas.clientWidth || 1, H = this.canvas.clientHeight || 1;
    const scr = (p) => { v3.copy(p).project(cam); return { x: (v3.x + 1) / 2 * W, y: (1 - v3.y) / 2 * H }; };
    const sx = (x, z) => scr(new THREE.Vector3(x, 0.1, z)).x / W; // 0..1 across
    // screen rect of a camera-facing sprite: world anchor `pos`, sprite.center (cx, cy), world size
    const rectOf = (pos, cx, cy, sw, sh) => {
      const a = scr(pos), r = scr(pos.clone().addScaledVector(camR, sw)), u = scr(pos.clone().addScaledVector(camU, sh));
      const w = Math.hypot(r.x - a.x, r.y - a.y), h = Math.hypot(u.x - a.x, u.y - a.y);
      return { x0: a.x - cx * w, x1: a.x + (1 - cx) * w, y0: a.y - (1 - cy) * h, y1: a.y + cy * h };
    };
    const unitLabels = [];
    for (const r of this.ents.values()) {
      const L = r.label;
      if (!L?.visible || !r.group.visible) continue;
      const pos = r.group.position.clone(); pos.y += L.position.y;
      const q = rectOf(pos, L.center.x, L.center.y, L.scale.x, L.scale.y);
      q.y0 += (q.y1 - q.y0) * 0.1; // the canvas has a little empty margin
      unitLabels.push(q);
    }
    const overlap = (q) => unitLabels.reduce((t, u) => t + Math.max(0, Math.min(q.x1, u.x1) - Math.max(q.x0, u.x0)) * Math.max(0, Math.min(q.y1, u.y1) - Math.max(q.y0, u.y0)), 0);
    for (const ps of centres.values()) {
      const items = ps.filter((p) => p.label).sort((a, b) => b.radius - a.radius);
      if (!items.length) continue;
      const { x, z } = ps[0], R = Math.max(...ps.map((p) => p.radius)) + 0.3, nl = items.length;
      const sprites = items.map((p) => lbl(p.label, (PASSIVE[p.side] || PASSIVE.any).text));
      const w = Math.max(...sprites.map((sp) => sp.scale.x));
      const fits = (ax, az, dx, dz) => { const a = sx(ax, az), b = sx(ax + dx * w, az + dz * w); return Math.min(a, b) > 0.21 && Math.max(a, b) < 0.79; };
      // candidate layouts: [{ at(j) -> [centerX, centerY, worldPos] }]
      const layouts = [];
      for (const slide of [0, -1.2, 1.2, -2.4, 2.4]) for (const sgn of [1, -1]) {
        const ax = x + rx * R * sgn + fx * slide, az = z + rz * R * sgn + fz * slide;
        if (!fits(ax, az, rx * sgn, rz * sgn)) continue;
        layouts.push((j) => [sgn > 0 ? 0 : 1, 0.5 - ((nl - 1) / 2 - j), new THREE.Vector3(ax, 0.1, az)]);
      }
      for (const lift of [0, 1, 2]) layouts.push((j) => [0.5, -0.05 - lift - (nl - 1 - j), new THREE.Vector3(x + fx * (R - 0.3), 0.1, z + fz * (R - 0.3))]);
      let best = null, bestCost = Infinity;
      for (const at of layouts) {
        const cost = sprites.reduce((t, sp, j) => { const [cx, cy, pos] = at(j); return t + overlap(rectOf(pos, cx, cy, sp.scale.x, sp.scale.y)); }, 0);
        if (cost < bestCost - 1e-6) { best = at; bestCost = cost; }
        if (cost === 0) break;
      }
      sprites.forEach((sp, j) => {
        const [cx, cy, pos] = best(j);
        sp.center.set(cx, cy); sp.position.copy(pos);
        this.hl.add(sp);
      });
    }
  }

  // Large walls fade while they stand between the camera and a unit that matters right now
  // (selected, hovered, targeted, being placed, or in the current animation).
  _fadeWalls(dt) {
    const pts = [];
    const h = this.highlights || {};
    for (const id of [h.selectedId, h.hoverId, ...(h.targets || []), ...this._focus]) {
      const r = id != null && this.ents.get(id);
      if (r) pts.push({ x: r.group.position.x, z: r.group.position.z, y: Math.min(1.2, r.model.userData.height * 0.5) });
    }
    for (const g of h.ghosts || (h.ghost ? [h.ghost] : [])) if (g?.x != null) pts.push({ x: g.x, z: g.z, y: 0.8 });
    const C = this.camera.position;
    for (const g of this.props.values()) {
      const w = g.userData.wall; if (!w) continue;
      let hide = false;
      for (const p of pts) {
        // where does the camera->point sight line cross the wall's centre line (in plan)?
        const ex = w.x2 - w.x1, ez = w.z2 - w.z1, dx = p.x - C.x, dz = p.z - C.z;
        const den = dx * ez - dz * ex; if (Math.abs(den) < 1e-6) continue;
        const s = ((w.x1 - C.x) * ez - (w.z1 - C.z) * ex) / den;          // along the sight line
        const u = ((w.x1 - C.x) * dz - (w.z1 - C.z) * dx) / den;          // along the wall
        const L = Math.hypot(ex, ez), pad = (w.th * 0.5 + 0.6) / (L || 1);
        if (s <= 0 || s >= 1 || u < -pad || u > 1 + pad) continue;
        const D = Math.hypot(dx, dz), behind = (1 - s) * D;               // point's distance past the wall
        if (behind < w.th * 0.5 + 0.2) continue;                         // standing on/at the wall
        const sf = Math.min(1, s + (w.th * 0.5) / D);                      // sight line at the wall's far face
        if (C.y + (0.1 - C.y) * sf < w.h + 0.6) { hide = true; break; }  // ... passes below its top: base hidden
      }
      const target = hide ? 0.28 : 1, ud = g.userData;
      ud.op = ud.op ?? 1;
      if (Math.abs(ud.op - target) < 1e-3) continue;
      ud.op += (target - ud.op) * Math.min(1, dt * 10);
      if (Math.abs(ud.op - target) < 0.01) ud.op = target;
      for (const m of ud.mats) {
        // toggling transparent changes the shader's OPAQUE define: it needs a recompile to take effect
        if (m.transparent !== ud.op < 1) { m.transparent = ud.op < 1; m.needsUpdate = true; }
        m.opacity = ud.op;
      }
    }
  }

  dispose() {
    cancelAnimationFrame(this._raf);
    for (const [t, ev, fn, o] of this._on) t.removeEventListener(ev, fn, o);
    window.removeEventListener('resize', this._resize);
    this._ro?.disconnect();
    disposeTree(this.scene);
    this.renderer.dispose();
  }
}

function rr(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
