// BoardView: owns the three.js scene, syncs it from engine state, animates
// engine events, draws UI highlights on the ground and handles picking + camera.
import * as THREE from 'three';
import { createRenderer, buildStage, buildWell, FIELD } from './stage.js';
import { buildModel, disposeModel, teamColor, TEAM } from './models.js';
import { buildProp } from './props.js';

const ease = {
  out: (t) => 1 - (1 - t) ** 3,
  inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
  lin: (t) => t,
  back: (t) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2,
};
const MELEE = 1.5;
const sleep = (bv, ms) => bv._tween(ms, () => {});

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
    this._ghost = null;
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
  // side: whose seat to look from (0 = -x, 1 = +x). Remembered for later resets.
  resetCamera(side = this.side || 0) {
    this.side = side;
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
    const cp = Math.cos(c.pitch);
    this.camera.position.set(c.target.x + Math.cos(c.yaw) * cp * c.dist, c.target.y + Math.sin(c.pitch) * c.dist, c.target.z + Math.sin(c.yaw) * cp * c.dist);
    this.camera.lookAt(c.target);
  }
  resize() {
    const w = this.canvas.clientWidth || window.innerWidth, h = this.canvas.clientHeight || window.innerHeight;
    if (this._size === `${w}x${h}`) return;
    const first = !this._size;
    this._size = `${w}x${h}`;
    this.renderer.setSize(w, h, false);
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
    for (const r of this.ents.values()) {
      const ud = r.model.userData;
      for (const s of ud.spin) s.obj.rotation.y += s.speed * dt;
      if (ud.bob) ud.bob.position.y = (ud.bob.userData.y0 ??= ud.bob.position.y) + Math.sin(time * 2 + r.phase) * 0.12;
    }
    for (const w of this.wells.values()) w.update(time);
    for (const o of this.hl.children) if (o.userData.pulse) {
      const p = 1 + Math.sin(time * 5) * 0.06; o.scale.set(p, 1, p);
    }
    if (this._ghost) this._ghost.position.y = 0.05 + Math.sin(time * 4) * 0.04;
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
    const model = buildModel(def?.model || e.model || 'pawn', e.owner, radius, { commander: e.kind === 'commander' });
    model.rotation.y = this._facing(e.owner);
    group.add(model);
    const pick = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, Math.max(1.5, model.userData.height), 12), new THREE.MeshBasicMaterial({ visible: false }));
    pick.position.y = pick.geometry.parameters.height / 2;
    pick.userData.entityId = e.id;
    group.add(pick);
    const c = document.createElement('canvas'); c.width = 256; c.height = 112;
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const label = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true, toneMapped: false }));
    label.renderOrder = 10;
    const lw = THREE.MathUtils.clamp(radius * 2.6, 1.9, 3.2);
    label.scale.set(lw, lw * (112 / 256), 1);
    label.position.y = model.userData.height + 0.55;
    group.add(label);
    model.traverse((o) => { if (o.isMesh) { o.userData.baseColor = o.material.color.clone(); o.userData.baseEm = o.material.emissive.clone(); o.userData.baseEi = o.material.emissiveIntensity; o.userData.baseOp = o.material.opacity; } });
    this.root.add(group);
    const hp0 = e.hp ?? def?.stats?.hp ?? 1;
    const rec = { id: e.id, owner: e.owner, group, model, pick, label, canvas: c, tex, radius, phase: Math.random() * 6, hp: hp0, maxHp: hp0, atk: 0, dim: false, kind: e.kind, labelKey: '' };
    this.ents.set(e.id, rec);
    return rec;
  }
  _removeEntity(id) {
    const r = this.ents.get(id); if (!r) return;
    this.root.remove(r.group);
    disposeModel(r.model);
    r.pick.geometry.dispose(); r.tex.dispose(); r.label.material.dispose();
    this.ents.delete(id);
  }
  _drawLabel(r) {
    const key = `${r.hp}|${r.maxHp}|${r.atk}|${r.dim}`;
    if (key === r.labelKey) return;
    r.labelKey = key;
    const g = r.canvas.getContext('2d'), W = 256;
    g.clearRect(0, 0, W, 112);
    const team = '#' + new THREE.Color(teamColor(r.owner)).getHexString();
    // hp bar
    const bx = 28, by = 6, bw = 200, bh = 22, frac = Math.max(0, Math.min(1, r.hp / Math.max(1, r.maxHp)));
    g.fillStyle = 'rgba(30,32,38,0.85)'; rr(g, bx - 3, by - 3, bw + 6, bh + 6, 8); g.fill();
    g.fillStyle = '#e9e6df'; rr(g, bx, by, bw, bh, 5); g.fill();
    g.fillStyle = frac > 0.34 ? team : '#e0a020'; rr(g, bx, by, Math.max(4, bw * frac), bh, 5); g.fill();
    // pills
    const pill = (x, w, bg, fg, text, icon) => {
      g.fillStyle = bg; rr(g, x, 40, w, 60, 30); g.fill();
      g.strokeStyle = 'rgba(30,32,38,0.9)'; g.lineWidth = 4; rr(g, x, 40, w, 60, 30); g.stroke();
      icon(x + 30, 70);
      g.fillStyle = fg; g.font = '800 46px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(text, x + w / 2 + 14, 72);
    };
    const sword = (x, y) => { g.strokeStyle = '#f4efe4'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 10, y + 12); g.lineTo(x + 10, y - 12); g.moveTo(x - 9, y - 1); g.lineTo(x + 1, y + 9); g.stroke(); };
    const heart = (x, y) => { g.fillStyle = '#d23a2e'; g.beginPath(); g.moveTo(x, y + 12); g.bezierCurveTo(x - 20, y - 2, x - 8, y - 16, x, y - 6); g.bezierCurveTo(x + 8, y - 16, x + 20, y - 2, x, y + 12); g.fill(); };
    const showAtk = r.atk > 0 || r.kind !== 'emplacement';
    if (showAtk) { pill(14, 110, '#2a2c33', '#ffffff', String(r.atk), sword); pill(132, 110, '#ffffff', '#1d1f24', String(r.hp), heart); }
    else pill(73, 110, '#ffffff', '#1d1f24', String(r.hp), heart);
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
  _fade(r, op) {
    r.model.traverse((o) => { if (o.isMesh) { o.material.transparent = true; o.material.opacity = (o.userData.baseOp ?? 1) * op; } });
    r.label.material.opacity = op;
  }
  _face(r, x, z) {
    const dx = x - r.group.position.x, dz = z - r.group.position.z;
    if (dx * dx + dz * dz > 1e-4) r.model.rotation.y = Math.atan2(dx, dz);
  }

  // ------------------------------------------------------------ sync
  /** Reconcile meshes with state (no animation). */
  sync(state) {
    this.state = state;
    const seen = new Set();
    for (const e of Object.values(state.entities || {})) {
      seen.add(e.id);
      let r = this.ents.get(e.id) || this._createEntity(e);
      r.group.position.set(e.x, 0, e.z);
      r.group.scale.setScalar(1);
      r.model.position.set(0, 0, 0);
      const s = this._stats(e);
      r.hp = e.hp; r.maxHp = Math.max(s.maxHp ?? e.hp, e.hp); r.atk = s.atk ?? 0; r.range = s.range ?? 1;
      const stunned = (e.statuses || []).some((st) => st.type === 'stun');
      const exhausted = e.owner === state.active && e.kind !== 'emplacement' && (e.summoningSick || (e.moved && e.attacked));
      this._setDim(r, !!(exhausted || stunned));
      this._drawLabel(r);
    }
    for (const id of [...this.ents.keys()]) if (!seen.has(id)) this._removeEntity(id);

    for (const w of state.wells || []) {
      let api = this.wells.get(w.id);
      if (!api) { api = buildWell(w); this.wells.set(w.id, api); this.root.add(api.group); }
      if (api.owner !== w.owner) api.setOwner(w.owner ?? null);
    }
    const obs = new Set();
    for (const o of state.obstacles || []) {
      obs.add(o.id);
      if (this.props.has(o.id)) continue;
      const g = new THREE.Group();
      g.position.set(o.x, 0, o.z);
      g.add(buildProp(o.prop, o.radius, typeof o.id === 'number' ? o.id + 1 : String(o.id).length * 13 + Math.round(o.x * 7), o.rot ?? null));
      this.root.add(g); this.props.set(o.id, g);
    }
    for (const [id, g] of this.props) if (!obs.has(id)) { this.root.remove(g); disposeTree(g); this.props.delete(id); }
    this.setHighlights(this.highlights);
  }

  // ------------------------------------------------------------ events
  /** Animate events sequentially; resolves after the final sync(state). */
  play(events, state) {
    const seq = ++this._playSeq;
    this._queue = this._queue.then(async () => {
      this._curSeq = seq;
      for (const ev of events || []) {
        try { await this._playEvent(ev); } catch (err) { console.warn('BoardView event failed', ev, err); }
      }
      this._curSeq = seq;
      if (state) this.sync(state);
    });
    return this._queue;
  }

  async _playEvent(ev) {
    const id = ev.targetId ?? ev.id ?? ev.entityId;
    switch (ev.type) {
      case 'entitySpawned': {
        const e = this._entityFromEvent(ev);
        if (!e || e.x == null) return;
        const r = this.ents.get(e.id) || this._createEntity(e);
        this._drawLabel(r);
        this._dust(e.x, e.z, r.radius, teamColor(e.owner));
        await this._tween(260, (t) => { r.model.position.y = 3 * (1 - t); r.group.scale.setScalar(0.6 + 0.4 * t); }, ease.back);
        return;
      }
      case 'entityMoved': {
        const r = this.ents.get(ev.id); if (!r || !ev.to) return;
        const from = ev.from || { x: r.group.position.x, z: r.group.position.z };
        this._face(r, ev.to.x, ev.to.z);
        const fly = r.model.userData.bob ? 0 : 1;
        await this._tween(300, (t) => {
          r.group.position.set(from.x + (ev.to.x - from.x) * t, fly * Math.sin(t * Math.PI) * 0.35, from.z + (ev.to.z - from.z) * t);
        }, ease.inOut);
        r.group.position.y = 0;
        return;
      }
      case 'attackDeclared': {
        const a = this.ents.get(ev.attackerId), d = this.ents.get(ev.targetId);
        if (!a || !d) return;
        const ap = a.group.position, dp = d.group.position;
        this._face(a, dp.x, dp.z);
        if (a.kind !== 'emplacement' && a.kind !== 'commander') this._face(d, ap.x, ap.z);
        const gap = Math.hypot(dp.x - ap.x, dp.z - ap.z) - a.radius - d.radius;
        const ranged = (a.range ?? 1) > MELEE || gap > MELEE + 0.2;
        if (!ranged) {
          const ox = ap.x, oz = ap.z, len = Math.max(0.01, Math.hypot(dp.x - ox, dp.z - oz)), k = Math.min(0.9, Math.max(0, gap) + 0.3) / len;
          await this._tween(130, (t) => a.group.position.set(ox + (dp.x - ox) * k * t, 0, oz + (dp.z - oz) * k * t), ease.inOut);
          this._tween(170, (t) => a.group.position.set(ox + (dp.x - ox) * k * (1 - t), 0, oz + (dp.z - oz) * k * (1 - t)));
        } else {
          const col = colorOf(TEAM[a.owner] ?? 0x888888);
          const bolt = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), new THREE.MeshBasicMaterial({ color: col.clone().lerp(new THREE.Color(0xffffff), 0.3), toneMapped: false }));
          const trail = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.16, 1.4, 6), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.5, toneMapped: false }));
          trail.rotation.x = Math.PI / 2; bolt.add(trail); trail.position.z = -0.7;
          this.fx.add(bolt);
          const h0 = a.model.userData.height * 0.7, h1 = d.model.userData.height * 0.5, arc = Math.min(4, Math.hypot(dp.x - ap.x, dp.z - ap.z) * 0.15);
          const S = ap.clone(), E = dp.clone();
          await this._tween(240, (t) => {
            const p = new THREE.Vector3().lerpVectors(S, E, t);
            p.y = h0 + (h1 - h0) * t + Math.sin(t * Math.PI) * arc;
            bolt.lookAt(p); bolt.position.copy(p);
          }, ease.lin);
          this.fx.remove(bolt); disposeTree(bolt);
        }
        return;
      }
      case 'damageDealt': case 'healed': {
        const r = this.ents.get(id); if (!r) return;
        const heal = ev.type === 'healed', amt = ev.amount ?? 0;
        r.hp = heal ? Math.min(r.maxHp, r.hp + amt) : r.hp - amt;
        this._drawLabel(r);
        this._popText(r, `${heal ? '+' : '-'}${amt}`, heal ? '#1f9a45' : '#d8261a', 1);
        const col = heal ? 0x40ff80 : 0xff3020;
        await this._tween(220, (t) => {
          this._flash(r, col, (1 - t) * 0.9);
          if (!heal) r.model.position.x = Math.sin(t * 30) * 0.08 * (1 - t);
        }, ease.lin);
        this._flash(r, col, 0); r.model.position.x = 0;
        return;
      }
      case 'statusApplied': case 'modApplied': {
        const r = this.ents.get(id); if (!r) return;
        let text;
        if (ev.type === 'statusApplied') text = String(ev.status ?? ev.statusType ?? ev.kind ?? ev.name ?? 'status').toUpperCase();
        else {
          const amt = ev.amount ?? ev.mod?.amount ?? 0;
          text = `${amt >= 0 ? '+' : ''}${amt} ${String(ev.stat ?? ev.mod?.stat ?? '').toUpperCase()}`;
          if ((ev.stat ?? ev.mod?.stat) === 'atk') { r.atk += amt; this._drawLabel(r); }
        }
        this._popText(r, text, '#3a3f8f', 0.75);
        await sleep(this, 160);
        return;
      }
      case 'areaEffect': {
        const col = colorOf(ev.tint, ev.owner != null ? TEAM[ev.owner] : 0xff7a30);
        const p = { x: ev.x, z: ev.z, radius: ev.radius ?? 2, angle: ev.angle ?? 60, length: ev.length ?? 6, width: ev.width ?? 1.5, dir: dirAngle(ev.dir) };
        const shape = ev.shape || 'circle';
        const fill = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.5, depthWrite: false, toneMapped: false });
        const edge = new THREE.MeshBasicMaterial({ color: col.clone().multiplyScalar(0.75), transparent: true, opacity: 0.9, depthWrite: false, toneMapped: false });
        const g = new THREE.Group();
        g.add(shapeMesh(shape, p, fill), outlineMesh(shape, p, edge, 0.18));
        this.fx.add(g);
        const grow = (t) => {
          const s = 0.25 + 0.75 * Math.min(1, t * 1.6);
          for (const c of g.children) {
            if (shape === 'circle') c.scale.set(s, 1, s);
            else c.scale.setScalar(s);
            c.position.y = 0.04;
          }
          fill.opacity = 0.5 * (t < 0.6 ? 1 : 1 - (t - 0.6) / 0.4);
          edge.opacity = 0.9 * (t < 0.6 ? 1 : 1 - (t - 0.6) / 0.4);
        };
        const done = this._tween(520, grow, ease.lin).then(() => { this.fx.remove(g); disposeTree(g); });
        await sleep(this, 300);
        void done;
        return;
      }
      case 'entityDied': {
        const r = this.ents.get(ev.id); if (!r) return;
        await this._tween(300, (t) => {
          r.group.scale.setScalar(1 - 0.75 * t);
          r.model.rotation.z = t * 0.6;
          r.group.position.y = -0.2 * t;
          this._fade(r, 1 - t);
        }, ease.inOut);
        this._removeEntity(ev.id);
        return;
      }
      case 'wellCaptured': {
        const w = this.wells.get(ev.wellId); if (!w) return;
        w.setOwner(ev.owner ?? null);
        await this._tween(320, (t) => w.pulse(t), ease.out);
        return;
      }
      default: return; // turnStarted, phaseChanged, manaChanged, card*, stack*, gameOver: HUD's job
    }
  }

  _popText(r, text, color, size) {
    const sp = textSprite(text, color, 72);
    const h = r.model.userData.height + 0.9;
    sp.scale.multiplyScalar(size * 0.9);
    const base = sp.scale.clone();
    sp.position.set(r.group.position.x, h, r.group.position.z);
    this.fx.add(sp);
    this._tween(750, (t) => {
      sp.position.y = h + t * 1.4;
      const pop = t < 0.15 ? 0.6 + (t / 0.15) * 0.6 : 1.2 - Math.min(0.2, (t - 0.15));
      sp.scale.set(base.x * pop, base.y * pop, 1);
      sp.material.opacity = t < 0.6 ? 1 : 1 - (t - 0.6) / 0.4;
    }, ease.lin).then(() => { this.fx.remove(sp); disposeTree(sp); });
  }
  _dust(x, z, radius, color) {
    const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.6, depthWrite: false });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.85, 1, 40), m);
    ring.rotation.x = -Math.PI / 2; ring.position.set(x, 0.04, z);
    this.fx.add(ring);
    this._tween(420, (t) => { ring.scale.setScalar(radius * (1 + t * 1.5)); m.opacity = 0.6 * (1 - t); }).then(() => { this.fx.remove(ring); disposeTree(ring); });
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
   * setHighlights({ selectedId, moveRing:{x,z,radius}, rangeRing:{x,z,radius}, targets:[ids],
   *                 area:{spec,origin:{x,z},point:{x,z}}, ghost:{defId,x,z,valid} })
   * Any field may be omitted/null. Replaces the previous highlight set.
   */
  setHighlights(h = {}) {
    this.highlights = h || {};
    for (const c of [...this.hl.children]) { this.hl.remove(c); if (c !== this._ghost) disposeTree(c); }
    const M = (color, opacity) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, toneMapped: false });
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
    if (h.moveRing) {
      const { x, z, radius } = h.moveRing;
      disc(x, z, radius, M(0x2f6fd6, 0.1));
      ring(x, z, radius, 0.14, M(0x2f6fd6, 0.85));
    }
    if (h.rangeRing) {
      const { x, z, radius } = h.rangeRing;
      ring(x, z, radius, 0.12, M(0x2b2f38, 0.7), 2.2, 0.065);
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
    if (h.ghost && h.ghost.x != null) {
      const gh = h.ghost, def = this._def(gh.defId);
      const radius = def?.stats?.radius ?? 0.6;
      const key = `${gh.defId}|${this.state?.active ?? 0}`;
      if (!this._ghost || this._ghost.userData.key !== key) {
        if (this._ghost) disposeModel(this._ghost);
        this._ghost = buildModel(def?.model || 'pawn', this.state?.active ?? 0, radius, { commander: def?.kind === 'commander' });
        this._ghost.userData.key = key;
        this._ghost.traverse((o) => { if (o.isMesh) { o.material.transparent = true; o.material.opacity = 0.5; o.material.depthWrite = false; o.castShadow = false; } });
        this._ghost.rotation.y = this._facing(this.state?.active ?? 0);
      }
      const col = gh.valid === false ? 0xd83030 : 0x2fa84f;
      this._ghost.traverse((o) => { if (o.isMesh) { o.material.emissive.setHex(col); o.material.emissiveIntensity = 0.35; } });
      this._ghost.position.set(gh.x, 0.05, gh.z);
      this.hl.add(this._ghost);
      disc(gh.x, gh.z, radius + 0.15, M(col, 0.18));
      ring(gh.x, gh.z, radius + 0.15, 0.12, M(col, 0.9));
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
