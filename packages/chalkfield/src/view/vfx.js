// Combat VFX: one pooled particle system (a single THREE.Points draw call) plus a handful of
// short-lived meshes (impact bursts, shock rings, ground decals, lightning ribbons, spikes,
// slashes) and world-space debris for deaths. Everything runs on its own clock (`update(dt)`),
// so lingering smoke never keeps the board "busy"; `clear()` drops it all at once.
//
// The white studio look: effects use saturated colours and dark accents (smoke, scorch, debris)
// with normal alpha blending - additive glow would vanish against white.
import * as THREE from 'three';

const TAU = Math.PI * 2;
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[(Math.random() * arr.length) | 0];

// ------------------------------------------------------------------ palette per vfx key
// c: main colour, c2: accent, dark: smoke/scorch tone
export const VFX = {
  plague: { c: 0x76c22e, c2: 0xc6f26a, dark: 0x3d5a1a, sound: 'plague' },
  fire: { c: 0xff6a12, c2: 0xffc23a, dark: 0x3b2a22, sound: 'fire' },
  shell: { c: 0xff8a1e, c2: 0xffd060, dark: 0x4a423c, sound: 'shell' },
  lightning: { c: 0x2f6bff, c2: 0x9fe0ff, dark: 0x2a3550, sound: 'lightning' },
  bone: { c: 0xeadfc4, c2: 0xb8a67c, dark: 0x6c6250, sound: 'bone' },
  steam: { c: 0xb4bac2, c2: 0xd9a03e, dark: 0x7d848c, sound: 'steam' },
  thorn: { c: 0x4f8a22, c2: 0x7a5228, dark: 0x2f4a16, sound: 'thorn' },
  water: { c: 0x1f86e0, c2: 0x8fd4ff, dark: 0x1a5a9a, sound: 'water' },
  wind: { c: 0x5fb7ad, c2: 0xd8f2ee, dark: 0x6f8f8a, sound: 'wind' },
  arcane: { c: 0x8a3cf0, c2: 0xe2a6ff, dark: 0x452078, sound: 'arcane' },
  heal: { c: 0x2fc25a, c2: 0xffd23a, dark: 0x1f7a3a, sound: 'heal' },
  blade: { c: 0x5d6b7c, c2: 0xffffff, dark: 0x2a2f38, sound: 'blade' },
};
export const VFX_KEYS = Object.keys(VFX);
const TINT_VFX = { plague: 'plague', ashen: 'plague', fire: 'fire', brass: 'steam', frost: 'water', shadow: 'arcane', holy: 'heal' };
/** Best vfx key for an event: explicit key, else from a legacy tint name, else fallback. */
export function vfxKey(v, tint, fallback = 'arcane') {
  if (v && VFX[v]) return v;
  if (typeof tint === 'string' && TINT_VFX[tint]) return TINT_VFX[tint];
  return fallback;
}

// ------------------------------------------------------------------ particles
// shape ids (fragment shader): 0 soft puff, 1 bead, 2 shard, 3 leaf, 4 star spark, 5 plus
const KIND = {
  spark: { shape: 4, g: -7, drag: 2.2, size: [0.35, 0.6], life: [0.16, 0.32], grow: -0.8, bounce: 0.3 },
  ember: { shape: 1, g: 3, drag: 1.6, size: [0.1, 0.2], life: [0.4, 0.8], grow: -0.6 },
  flame: { shape: 0, g: 5, drag: 3.2, size: [0.7, 1.2], life: [0.22, 0.42], grow: 0.3 },
  smoke: { shape: 0, g: 1.4, drag: 2.4, size: [0.8, 1.3], life: [0.5, 0.85], grow: 1.3, alpha: 0.55 },
  dust: { shape: 0, g: 0.4, drag: 3.5, size: [0.6, 1.0], life: [0.35, 0.6], grow: 1.1, alpha: 0.5 },
  shard: { shape: 2, g: -16, drag: 0.5, size: [0.22, 0.4], life: [0.45, 0.75], spin: 14, bounce: 0.35 },
  droplet: { shape: 1, g: -15, drag: 0.4, size: [0.12, 0.24], life: [0.35, 0.65], bounce: -1 },
  leaf: { shape: 3, g: -2.4, drag: 2.6, size: [0.3, 0.45], life: [0.6, 1.0], spin: 7 },
  mote: { shape: 1, g: 2, drag: 1.2, size: [0.12, 0.22], life: [0.45, 0.85] },
  star: { shape: 4, g: 1.6, drag: 1.5, size: [0.35, 0.6], life: [0.35, 0.7], grow: -0.4 },
  wisp: { shape: 0, g: 2.6, drag: 1.6, size: [0.45, 0.75], life: [0.45, 0.8], grow: -0.4, alpha: 0.7 },
  puff: { shape: 0, g: 0.5, drag: 1.6, size: [1.1, 1.8], life: [0.7, 1.05], grow: 0.7, alpha: 0.6 },
  plus: { shape: 5, g: 2.2, drag: 1.2, size: [0.3, 0.45], life: [0.5, 0.85] },
};

const PVERT = /* glsl */`
  attribute vec3 color; attribute float aAlpha; attribute float aSize; attribute float aShape; attribute float aRot;
  uniform float uScale;
  varying vec3 vColor; varying float vAlpha; varying float vShape; varying float vRot;
  void main() {
    vColor = color; vAlpha = aAlpha; vShape = aShape; vRot = aRot;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aAlpha <= 0.0 ? 0.0 : aSize * uScale / max(0.1, -mv.z);
    gl_Position = projectionMatrix * mv;
  }`;
const PFRAG = /* glsl */`
  varying vec3 vColor; varying float vAlpha; varying float vShape; varying float vRot;
  void main() {
    vec2 uv = gl_PointCoord - 0.5; uv.y = -uv.y;
    float c = cos(vRot), s = sin(vRot);
    vec2 r = vec2(c * uv.x - s * uv.y, s * uv.x + c * uv.y);
    float len = length(uv), a = 0.0; vec3 col = vColor;
    if (vShape < 0.5) { a = smoothstep(0.5, 0.08, len); col *= 0.92 + 0.16 * (0.5 - len); }
    else if (vShape < 1.5) { a = 1.0 - smoothstep(0.42, 0.5, len); col *= 0.78 + 0.5 * max(0.0, 0.3 - length(uv - vec2(-0.12, 0.12))); }
    else if (vShape < 2.5) { a = step(-0.38, r.y) * step(abs(r.x), (0.45 - r.y) * 0.42); col *= r.x > 0.0 ? 1.0 : 0.72; }
    else if (vShape < 3.5) { float e = (r.x * r.x) / 0.03 + (r.y * r.y) / 0.2; a = 1.0 - smoothstep(0.85, 1.0, e); col *= abs(r.x) < 0.025 ? 0.65 : 1.0; }
    else if (vShape < 4.5) {
      float arm = max(1.0 - smoothstep(0.0, 0.07, abs(r.x)), 1.0 - smoothstep(0.0, 0.07, abs(r.y))) * (1.0 - smoothstep(0.05, 0.5, len));
      a = max(arm, 1.0 - smoothstep(0.08, 0.2, len)); col = mix(col, vec3(1.0), (1.0 - smoothstep(0.0, 0.12, len)) * 0.6);
    } else { a = (step(abs(uv.x), 0.11) * step(abs(uv.y), 0.4) + step(abs(uv.y), 0.11) * step(abs(uv.x), 0.4)) > 0.0 ? 1.0 : 0.0; }
    a *= vAlpha;
    if (a < 0.02) discard;
    gl_FragColor = vec4(col, a);
    #include <colorspace_fragment>
  }`;

class Particles {
  constructor(n = 3000) {
    this.n = n; this.i = 0; this.alive = 0;
    const f = (k) => new Float32Array(n * k);
    this.pos = f(3); this.vel = f(3); this.col = f(3); this.c0 = f(3); this.c1 = f(3);
    this.alpha = f(1); this.size = f(1); this.shape = f(1); this.rot = f(1);
    this.life = f(1); this.max = f(1); this.s0 = f(1); this.grow = f(1); this.g = f(1); this.drag = f(1);
    this.spin = f(1); this.bounce = f(1); this.a0 = f(1);
    const geo = new THREE.BufferGeometry();
    const attr = (name, arr, k) => { const a = new THREE.BufferAttribute(arr, k); a.setUsage(THREE.DynamicDrawUsage); geo.setAttribute(name, a); return a; };
    this.attrs = [attr('position', this.pos, 3), attr('color', this.col, 3), attr('aAlpha', this.alpha, 1), attr('aSize', this.size, 1), attr('aShape', this.shape, 1), attr('aRot', this.rot, 1)];
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
    this.mat = new THREE.ShaderMaterial({ vertexShader: PVERT, fragmentShader: PFRAG, uniforms: { uScale: { value: 600 } }, transparent: true, depthWrite: false });
    this.points = new THREE.Points(geo, this.mat);
    this.points.frustumCulled = false; this.points.renderOrder = 8;
  }
  /** spawn(kind, pos {x,y,z}, vel {x,y,z}, color, color2?, o?) */
  spawn(kind, p, v, color, color2 = null, o = {}) {
    const K = KIND[kind] || KIND.dust, i = this.i; this.i = (this.i + 1) % this.n;
    const c0 = new THREE.Color(color), c1 = new THREE.Color(color2 ?? color);
    this.pos.set([p.x, p.y, p.z], i * 3); this.vel.set([v.x, v.y, v.z], i * 3);
    this.c0.set([c0.r, c0.g, c0.b], i * 3); this.c1.set([c1.r, c1.g, c1.b], i * 3);
    this.max[i] = this.life[i] = (o.life ?? rnd(...K.life));
    this.s0[i] = (o.size ?? rnd(...K.size)) * (o.scale ?? 1);
    this.grow[i] = K.grow ?? 0; this.g[i] = o.g ?? K.g; this.drag[i] = K.drag;
    this.spin[i] = (K.spin ?? 0) * rnd(-1, 1); this.rot[i] = rnd(0, TAU); this.bounce[i] = K.bounce ?? 0;
    this.shape[i] = K.shape; this.a0[i] = (o.alpha ?? K.alpha ?? 1);
    this.alpha[i] = 0.001; this.size[i] = this.s0[i];
  }
  update(dt) {
    const { pos, vel, n } = this;
    let alive = 0;
    for (let i = 0; i < n; i++) {
      if (this.life[i] <= 0) { if (this.alpha[i] !== 0) { this.alpha[i] = 0; } continue; }
      alive++;
      this.life[i] -= dt;
      if (this.life[i] <= 0) { this.alpha[i] = 0; continue; }
      const k = 1 - this.life[i] / this.max[i], j = i * 3;
      const dr = Math.exp(-this.drag[i] * dt);
      vel[j] *= dr; vel[j + 2] *= dr; vel[j + 1] = vel[j + 1] * dr + this.g[i] * dt;
      pos[j] += vel[j] * dt; pos[j + 1] += vel[j + 1] * dt; pos[j + 2] += vel[j + 2] * dt;
      if (pos[j + 1] < 0.03) {
        if (this.bounce[i] < 0) { this.life[i] = Math.min(this.life[i], 0.05); pos[j + 1] = 0.03; }
        else { pos[j + 1] = 0.03; vel[j + 1] = Math.abs(vel[j + 1]) * this.bounce[i]; vel[j] *= 0.6; vel[j + 2] *= 0.6; this.spin[i] *= 0.5; }
      }
      this.rot[i] += this.spin[i] * dt;
      for (let c = 0; c < 3; c++) this.col[j + c] = this.c0[j + c] + (this.c1[j + c] - this.c0[j + c]) * k;
      this.size[i] = this.s0[i] * Math.max(0.05, 1 + this.grow[i] * k);
      this.alpha[i] = this.a0[i] * Math.min(1, k * 10) * (k > 0.55 ? 1 - (k - 0.55) / 0.45 : 1);
    }
    this.alive = alive;
    for (const a of this.attrs) a.needsUpdate = true;
  }
  clear() { this.life.fill(0); this.alpha.fill(0); for (const a of this.attrs) a.needsUpdate = true; this.alive = 0; }
}

// ------------------------------------------------------------------ canvas textures
function canvasTex(size, draw) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
let TEX = null;
function textures() {
  if (TEX) return TEX;
  const star = canvasTex(256, (g, S) => { // comic impact burst: white body, grey rim (tinted by material colour)
    const spikes = 11, cx = S / 2;
    const path = (R0, R1) => {
      g.beginPath();
      for (let i = 0; i <= spikes * 2; i++) {
        const a = (i / (spikes * 2)) * TAU, r = i % 2 ? R0 * (0.8 + ((i * 37) % 7) / 25) : R1 * (0.85 + ((i * 53) % 5) / 25);
        g.lineTo(cx + Math.cos(a) * r, cx + Math.sin(a) * r);
      }
      g.closePath();
    };
    g.fillStyle = '#9a9a9a'; path(S * 0.24, S * 0.49); g.fill();
    g.fillStyle = '#ffffff'; path(S * 0.18, S * 0.4); g.fill();
  });
  const glow = canvasTex(128, (g, S) => {
    const rg = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
    rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(0.35, 'rgba(255,255,255,0.7)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = rg; g.fillRect(0, 0, S, S);
  });
  const splat = canvasTex(256, (g, S) => { // blotchy splatter / scorch, white (tinted)
    let s = 11; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    g.fillStyle = '#fff';
    g.beginPath();
    for (let i = 0; i <= 28; i++) { const a = (i / 28) * TAU, rr = S * (0.26 + r() * 0.12); g.lineTo(S / 2 + Math.cos(a) * rr, S / 2 + Math.sin(a) * rr); }
    g.fill();
    for (let i = 0; i < 16; i++) {
      const a = r() * TAU, d = S * (0.3 + r() * 0.16), rr = S * (0.015 + r() * 0.045);
      g.beginPath(); g.arc(S / 2 + Math.cos(a) * d, S / 2 + Math.sin(a) * d, rr, 0, TAU); g.fill();
    }
    g.globalCompositeOperation = 'destination-out';
    const rg = g.createRadialGradient(S / 2, S / 2, S * 0.05, S / 2, S / 2, S * 0.5);
    rg.addColorStop(0, 'rgba(0,0,0,0)'); rg.addColorStop(1, 'rgba(0,0,0,0.5)');
    g.fillStyle = rg; g.fillRect(0, 0, S, S);
  });
  const rune = canvasTex(256, (g, S) => { // arcane circle
    const c = S / 2;
    g.strokeStyle = '#fff'; g.lineWidth = 7;
    g.beginPath(); g.arc(c, c, S * 0.46, 0, TAU); g.stroke();
    g.lineWidth = 4; g.beginPath(); g.arc(c, c, S * 0.36, 0, TAU); g.stroke();
    g.lineWidth = 5; g.beginPath();
    for (let i = 0; i <= 5; i++) { const a = (i * 2 / 5) * TAU - Math.PI / 2; g.lineTo(c + Math.cos(a) * S * 0.36, c + Math.sin(a) * S * 0.36); }
    g.stroke();
    g.fillStyle = '#fff';
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; g.save(); g.translate(c + Math.cos(a) * S * 0.41, c + Math.sin(a) * S * 0.41); g.rotate(a); g.fillRect(-6, -3, 12, 6); g.fillRect(-2, -9, 4, 18); g.restore(); }
  });
  const slash = canvasTex(256, (g, S) => { // crescent swipe: grey rim, white core, tapering tips
    const cres = (r0, r1, oy, a0, a1) => { g.beginPath(); g.arc(S / 2, S / 2, S * r0, Math.PI * a0, Math.PI * a1); g.arc(S / 2, S * oy, S * r1, Math.PI * (a1 - 0.05), Math.PI * (a0 + 0.05), true); g.closePath(); g.fill(); };
    g.fillStyle = '#8c8c8c'; cres(0.46, 0.42, 0.6, 1.05, 1.95);
    g.fillStyle = '#ffffff'; cres(0.445, 0.425, 0.565, 1.12, 1.88);
  });
  const beam = canvasTex(64, (g, S) => { // vertical fade for light columns (v = 0 at the bottom)
    const lg = g.createLinearGradient(0, S, 0, 0);
    lg.addColorStop(0, 'rgba(255,255,255,0.9)'); lg.addColorStop(0.5, 'rgba(255,255,255,0.35)'); lg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = lg; g.fillRect(0, 0, S, S);
  });
  TEX = { star, glow, splat, rune, slash, beam };
  return TEX;
}

const GEO = {};
const geo = (k, make) => GEO[k] || (GEO[k] = make());

// ------------------------------------------------------------------ the system
export class Vfx {
  constructor(scene, camera) {
    this.scene = scene; this.camera = camera;
    this.group = new THREE.Group(); this.group.name = 'vfx';
    scene.add(this.group);
    this.p = new Particles(3000);
    this.group.add(this.p.points);
    this.items = [];   // { obj, t, life, upd(k, dt, item), done?() }
    this.timers = [];  // { t, fn }
    this.decals = [];
    this.time = 0;
  }
  setScale(heightPx, fovDeg) { this.p.mat.uniforms.uScale.value = heightPx / (2 * Math.tan((fovDeg * Math.PI) / 360)); }
  get active() { return this.items.length + this.timers.length + this.p.alive; }

  update(dt) {
    this.time += dt;
    if (this.timers.length) {
      const due = this.timers.filter((t) => t.t <= this.time);
      if (due.length) { this.timers = this.timers.filter((t) => t.t > this.time); for (const t of due) t.fn(); }
    }
    for (let i = this.items.length - 1; i >= 0; i--) {
      const it = this.items[i];
      it.t += dt;
      const k = Math.min(1, it.t / it.life);
      it.upd?.(k, dt, it);
      if (k >= 1) { this.items.splice(i, 1); this._drop(it); }
    }
    this.p.update(dt);
  }
  _drop(it) {
    if (it.obj) { it.obj.parent?.remove(it.obj); if (!it.keepGeo) it.obj.traverse((o) => { if (o.material) { o.material.dispose(); } if (o.geometry && !o.isSprite && !o.geometry.userData.shared) o.geometry.dispose(); }); }
    it.done?.();
    const d = this.decals.indexOf(it); if (d >= 0) this.decals.splice(d, 1);
  }
  clear() {
    this.timers = [];
    const list = this.items; this.items = [];
    for (const it of list) this._drop(it);
    this.decals = [];
    this.p.clear();
  }
  later(ms, fn) { if (ms <= 0) fn(); else this.timers.push({ t: this.time + ms / 1000, fn }); }
  add(obj, life, upd, o = {}) { if (obj) this.group.add(obj); const it = { obj, t: 0, life: life / 1000, upd, ...o }; this.items.push(it); return it; }

  // ---------------------------------------------------------------- primitives
  emit(kind, n, at, o = {}) {
    // o: spread (radius), up (vy range), out (radial speed), dir {x,z} + push, color, color2, y, scale
    const col = o.color ?? 0xffffff;
    for (let i = 0; i < n; i++) {
      const a = rnd(0, TAU), r = (o.spread ?? 0) * Math.sqrt(Math.random());
      const ox = Math.cos(a) * r, oz = Math.sin(a) * r;
      const out = o.out != null ? rnd(o.out * 0.4, o.out) : 0, oa = o.cone != null ? (o.cone.a + rnd(-o.cone.w, o.cone.w)) : a;
      const v = { x: Math.cos(oa) * out, y: o.up ? rnd(o.up[0], o.up[1]) : 0, z: Math.sin(oa) * out };
      if (o.dir) { v.x += o.dir.x * (o.push ?? 0) * rnd(0.6, 1.2); v.z += o.dir.z * (o.push ?? 0) * rnd(0.6, 1.2); }
      if (o.swirl) { v.x += -Math.sin(a) * o.swirl; v.z += Math.cos(a) * o.swirl; }
      const c = Array.isArray(col) ? pick(col) : col;
      this.p.spawn(kind, { x: at.x + ox, y: (at.y ?? 0.3) + rnd(0, o.h ?? 0), z: at.z + oz }, v, c, o.color2 ?? null, { scale: o.scale, life: o.life ? rnd(o.life[0], o.life[1]) : undefined, alpha: o.alpha, g: o.g });
    }
  }
  /** Comic impact burst (camera-facing), tinted. */
  burst(at, color, size = 1.6, life = 200) {
    const m = new THREE.SpriteMaterial({ map: textures().star, color, transparent: true, depthTest: false, toneMapped: false });
    const sp = new THREE.Sprite(m); sp.position.set(at.x, at.y ?? 1, at.z); sp.renderOrder = 15;
    m.rotation = rnd(0, TAU);
    this.add(sp, life, (k) => { const s = size * (0.45 + 0.75 * Math.min(1, k * 3)); sp.scale.set(s, s, 1); m.opacity = k < 0.45 ? 1 : 1 - (k - 0.45) / 0.55; });
  }
  glow(at, color, size = 2, life = 260, op = 0.75) {
    const m = new THREE.SpriteMaterial({ map: textures().glow, color, transparent: true, depthWrite: false, toneMapped: false, opacity: op });
    const sp = new THREE.Sprite(m); sp.position.set(at.x, at.y ?? 1, at.z); sp.renderOrder = 9;
    this.add(sp, life, (k) => { const s = size * (0.6 + 0.6 * k); sp.scale.set(s, s, 1); m.opacity = op * (1 - k); });
  }
  /** Expanding flat ring on the ground. */
  ring(x, z, color, r0, r1, life = 380, w = 0.22, y = 0.06, op = 0.9) { // w: band width at the larger radius
    const m = new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
    const ratio = Math.round(THREE.MathUtils.clamp((w * 1.6) / Math.max(r0, r1, 0.1), 0.03, 0.4) * 50) / 50;
    const g = geo('ring' + ratio, () => { const q = new THREE.RingGeometry(1 - ratio, 1, 64); q.userData.shared = true; return q; });
    const mesh = new THREE.Mesh(g, m); mesh.rotation.x = -Math.PI / 2; mesh.position.set(x, y, z); mesh.renderOrder = 4;
    this.add(mesh, life, (k) => {
      const e = 1 - (1 - k) ** 3, r = r0 + (r1 - r0) * e;
      mesh.scale.set(r, r, 1);
      m.opacity = op * (1 - k);
    });
  }
  /** Flat filled disc flash on the ground (area footprint) */
  fill(mesh, life, op = 0.45) {
    mesh.traverse((o) => { if (o.material) { o.material.transparent = true; o.material.depthWrite = false; } });
    this.add(mesh, life, (k) => mesh.traverse((o) => { if (o.material) o.material.opacity = op * (k < 0.3 ? k / 0.3 : 1 - (k - 0.3) / 0.7); }));
  }
  /** Fading ground decal (scorch / splatter); capped so the table stays clean. */
  decal(x, z, color, radius = 1.5, life = 1800, op = 0.55) {
    while (this.decals.length >= 10) { const old = this.decals.shift(); const i = this.items.indexOf(old); if (i >= 0) { this.items.splice(i, 1); this._drop(old); } }
    const m = new THREE.MeshBasicMaterial({ map: textures().splat, color, transparent: true, depthWrite: false, toneMapped: false, opacity: op, polygonOffset: true, polygonOffsetFactor: -2 });
    const g = geo('plane', () => { const q = new THREE.PlaneGeometry(2, 2); q.userData.shared = true; return q; });
    const mesh = new THREE.Mesh(g, m); mesh.rotation.set(-Math.PI / 2, 0, rnd(0, TAU)); mesh.position.set(x, 0.02 + this.decals.length * 0.001, z); mesh.renderOrder = 2;
    mesh.scale.setScalar(radius);
    const it = this.add(mesh, life, (k) => { mesh.scale.setScalar(radius * (k < 0.08 ? 0.6 + 5 * k : 1)); m.opacity = op * (k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4); });
    this.decals.push(it);
  }
  /** Jagged lightning ribbon from a to b (3D points). */
  bolt(a, b, { color = VFX.lightning.c, core = 0xffffff, width = 0.28, life = 220, jag = 0.6, forks = 1 } = {}) {
    const cam = this.camera.position;
    const mk = (pts, w, col, ro) => {
      const pos = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const p = pts[i], q = pts[i + 1];
        const d = new THREE.Vector3().subVectors(q, p), mid = p.clone().add(q).multiplyScalar(0.5);
        const side = new THREE.Vector3().crossVectors(d, new THREE.Vector3().subVectors(cam, mid)).normalize().multiplyScalar(w / 2);
        const A = p.clone().add(side), B = p.clone().sub(side), C = q.clone().add(side), D = q.clone().sub(side);
        pos.push(A.x, A.y, A.z, B.x, B.y, B.z, C.x, C.y, C.z, B.x, B.y, B.z, D.x, D.y, D.z, C.x, C.y, C.z);
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      const m = new THREE.MeshBasicMaterial({ color: col, transparent: true, depthWrite: false, depthTest: false, toneMapped: false, side: THREE.DoubleSide });
      const mesh = new THREE.Mesh(g, m); mesh.renderOrder = ro; return mesh;
    };
    const path = (a0, b0, j, n) => {
      const pts = [a0.clone()];
      const d = new THREE.Vector3().subVectors(b0, a0);
      for (let i = 1; i < n; i++) {
        const p = a0.clone().addScaledVector(d, i / n);
        p.x += rnd(-j, j); p.y += rnd(-j, j) * 0.6; p.z += rnd(-j, j);
        pts.push(p);
      }
      pts.push(b0.clone());
      return pts;
    };
    const n = Math.max(4, Math.round(a.distanceTo(b) / 1.1));
    const grp = new THREE.Group();
    const main = path(a, b, jag, n);
    grp.add(mk(main, width, color, 16), mk(main, width * 0.35, core, 17));
    for (let f = 0; f < forks; f++) {
      const s = main[1 + ((Math.random() * (main.length - 2)) | 0)];
      const e = s.clone().add(new THREE.Vector3(rnd(-1.6, 1.6), rnd(-1.4, -0.2), rnd(-1.6, 1.6)));
      grp.add(mk(path(s, e, jag * 0.6, 3), width * 0.5, color, 16));
    }
    this.add(grp, life, (k) => { const o = k < 0.6 ? (Math.random() < 0.85 ? 1 : 0.35) : 1 - (k - 0.6) / 0.4; grp.children.forEach((c) => (c.material.opacity = o)); });
  }
  /** Cones that punch up out of the ground and sink back (bone spikes, thorns). */
  spikes(points, { color, color2 = null, h = 1.4, r = 0.18, life = 620, lean = 0.35 }) {
    const g = geo('spike', () => { const q = new THREE.ConeGeometry(1, 1, 5); q.translate(0, 0.5, 0); q.userData.shared = true; return q; });
    const mats = [new THREE.MeshStandardMaterial({ color, roughness: 0.8, flatShading: true, transparent: true })];
    if (color2 != null) mats.push(new THREE.MeshStandardMaterial({ color: color2, roughness: 0.8, flatShading: true, transparent: true }));
    const grp = new THREE.Group();
    const list = points.map((p, i) => {
      const m = new THREE.Mesh(g, mats[i % mats.length]);
      const hh = h * rnd(0.6, 1.15), rr = r * rnd(0.7, 1.3);
      m.position.set(p.x, 0, p.z); m.rotation.set(rnd(-lean, lean), rnd(0, TAU), rnd(-lean, lean)); m.castShadow = true;
      m.scale.set(rr, 0.01, rr); grp.add(m);
      return { m, hh, d: p.delay ?? 0 };
    });
    this.add(grp, life, (k, dt, it) => {
      const t = it.t * 1000;
      for (const s of list) {
        const u = THREE.MathUtils.clamp((t - s.d) / 110, 0, 1), dn = THREE.MathUtils.clamp((t - s.d - life * 0.55) / (life * 0.35), 0, 1);
        const up = u < 1 ? 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2 : 1;
        s.m.scale.y = Math.max(0.01, s.hh * up * (1 - dn));
      }
      if (k > 0.75) for (const m of mats) m.opacity = 1 - (k - 0.75) / 0.25;
    });
    grp.traverse((o) => { if (o.geometry) o.geometry.userData.shared = true; });
  }
  /** A crescent swipe across a point; dir = yaw of the swing in radians. */
  slash(at, color, size = 2.2, life = 180, tilt = 0) {
    const m = new THREE.MeshBasicMaterial({ map: textures().slash, color, transparent: true, depthWrite: false, depthTest: false, toneMapped: false, side: THREE.DoubleSide });
    const g = geo('plane', () => { const q = new THREE.PlaneGeometry(2, 2); q.userData.shared = true; return q; });
    const mesh = new THREE.Mesh(g, m); mesh.renderOrder = 14;
    mesh.position.set(at.x, at.y ?? 1, at.z);
    mesh.quaternion.copy(this.camera.quaternion);
    mesh.rotateZ(tilt);
    this.add(mesh, life, (k) => { const s = size * (0.7 + 0.4 * k); mesh.scale.set(s, s * (0.6 + 0.5 * k), 1); m.opacity = k < 0.3 ? 1 : 1 - (k - 0.3) / 0.7; });
  }
  /** A flat crescent whirling round a centre at height y (wind). */
  swirl(x, z, color, radius, y, phase, life = 500) {
    const m = new THREE.MeshBasicMaterial({ map: textures().slash, color, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
    const g = geo('plane', () => { const q = new THREE.PlaneGeometry(2, 2); q.userData.shared = true; return q; });
    const mesh = new THREE.Mesh(g, m); mesh.renderOrder = 6;
    const holder = new THREE.Group(); holder.position.set(x, y, z); holder.add(mesh);
    mesh.rotation.x = -Math.PI / 2; mesh.scale.setScalar(radius);
    this.add(holder, life, (k) => { holder.rotation.y = phase + k * 7; holder.position.y = y + k * 0.8; m.opacity = 0.8 * Math.sin(k * Math.PI); });
  }
  /** Flat textured ground glyph that spins and fades (arcane circle). */
  glyph(x, z, color, radius, life = 700) {
    const m = new THREE.MeshBasicMaterial({ map: textures().rune, color, transparent: true, depthWrite: false, toneMapped: false });
    const g = geo('plane', () => { const q = new THREE.PlaneGeometry(2, 2); q.userData.shared = true; return q; });
    const mesh = new THREE.Mesh(g, m); mesh.rotation.x = -Math.PI / 2; mesh.position.set(x, 0.07, z); mesh.renderOrder = 4;
    this.add(mesh, life, (k) => { mesh.rotation.z = k * 2.2; mesh.scale.setScalar(radius * (k < 0.2 ? 0.5 + 2.5 * k : 1)); m.opacity = k < 0.6 ? 0.9 : 0.9 * (1 - (k - 0.6) / 0.4); });
  }
  /** Rising column of light (heal / capture). */
  column(x, z, color, radius = 1, h = 4, life = 600, op = 0.35) {
    const g = geo('col', () => { const q = new THREE.CylinderGeometry(1, 1, 1, 24, 1, true); q.translate(0, 0.5, 0); q.userData.shared = true; return q; });
    const m = new THREE.MeshBasicMaterial({ color, map: textures().beam, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(g, m); mesh.position.set(x, 0, z); mesh.renderOrder = 7;
    this.add(mesh, life, (k) => { mesh.scale.set(radius * (1 - 0.4 * k), h * Math.min(1, k * 4), radius * (1 - 0.4 * k)); m.opacity = op * (k < 0.5 ? 1 : 1 - (k - 0.5) / 0.5); });
  }
  /** World-space debris from a dying model's meshes. mode: 'shatter' | 'crumble'. */
  debris(meshes, origin, mode = 'shatter', away = null, life = 900) {
    const grp = new THREE.Group(); this.group.add(grp);
    const parts = meshes.map((m) => {
      grp.attach(m);
      if (!m.material.transparent) { m.material.transparent = true; m.material.needsUpdate = true; }   // OPAQUE define: recompile
      const p = m.position, dx = p.x - origin.x, dz = p.z - origin.z, d = Math.hypot(dx, dz) || 1;
      const sp = mode === 'shatter' ? rnd(2.5, 6) : rnd(0.3, 1.4);
      const v = new THREE.Vector3((dx / d) * sp, mode === 'shatter' ? rnd(2, 6.5) : rnd(-0.5, 1), (dz / d) * sp);
      if (away) { v.x += away.x * (mode === 'shatter' ? 3 : 0.8); v.z += away.z * (mode === 'shatter' ? 3 : 0.8); }
      const s = mode === 'shatter' ? 9 : 3;
      return { m, v, w: new THREE.Vector3(rnd(-s, s), rnd(-s, s), rnd(-s, s)), y0: p.y, delay: mode === 'crumble' ? p.y * 0.06 : 0, op: m.material.opacity ?? 1 };
    });
    this.add(grp, life, (k, dt, it) => {
      for (const q of parts) {
        if (it.t < q.delay) continue;
        q.v.y -= 18 * dt;
        q.m.position.addScaledVector(q.v, dt);
        q.m.rotation.x += q.w.x * dt; q.m.rotation.y += q.w.y * dt; q.m.rotation.z += q.w.z * dt;
        if (q.m.position.y < 0.08) { q.m.position.y = 0.08; q.v.y = Math.abs(q.v.y) * 0.25; q.v.x *= 0.5; q.v.z *= 0.5; q.w.multiplyScalar(0.5); }
        if (k > 0.55) { q.m.material.opacity = q.op * (1 - (k - 0.55) / 0.45); if (mode === 'crumble') q.m.position.y -= dt * 0.6; }
      }
    }, { keepGeo: true });
  }
  /**
   * A dead model, moved into world space and animated by death variant: 'shatter' (pieces fly),
   * 'crumble' (pieces slump into a dusty heap), 'dissolve' (rises and fades into wisps), 'fall'
   * (tips over its base edge away from the killing blow). Disposes the model's materials after.
   */
  corpse(model, { variant = 'fall', away = { x: 1, z: 0 }, colors = [0xb8ad98], height = 2, radius = 0.6, big = false } = {}) {
    model.updateMatrixWorld(true);
    const wp = new THREE.Vector3(); model.getWorldPosition(wp);
    const edge = variant === 'fall' ? radius * 0.8 : 0;
    const pivot = new THREE.Group(); pivot.position.set(wp.x + away.x * edge, 0, wp.z + away.z * edge);
    this.group.add(pivot); pivot.updateMatrixWorld(true);
    pivot.attach(model);
    const mats = new Set();
    model.traverse((o) => { if (o.isMesh) { mats.add(o.material); if (!o.material.transparent) { o.material.transparent = true; o.material.needsUpdate = true; } o.material.userData.op0 ??= o.material.opacity; } });
    const fade = (k) => { for (const m of mats) m.opacity = m.userData.op0 * k; };
    const fig = model.userData.fig, at = { x: wp.x, y: height * 0.5, z: wp.z }, n = big ? 2 : 1;
    const figMeshes = () => { const l = []; fig?.traverse((o) => { if (o.isMesh) l.push(o); }); return l; };
    const dispose = () => { for (const m of mats) m.dispose(); };
    if (variant === 'shatter' || variant === 'crumble') {
      const sh = variant === 'shatter';
      this.debris(figMeshes(), new THREE.Vector3(wp.x, height * 0.35, wp.z), variant, away, sh ? 850 : 1000);
      this.emit('shard', 14 * n, at, { spread: radius * 0.6, h: height * 0.5, out: sh ? 5 : 2, up: sh ? [2, 7] : [0.5, 3], color: colors, dir: away, push: sh ? 2 : 0 });
      this.emit('dust', (sh ? 4 : 10) * n, { x: wp.x, y: 0.3, z: wp.z }, { spread: radius, out: 2.5, up: [0.3, 1.5], color: 0xc8bfae, color2: 0xece8e0, scale: sh ? 0.8 : 1.3 });
      if (colors.includes(0xbfeeff)) this.emit('star', 8 * n, at, { spread: radius, out: 4, up: [1, 4], color: 0xbfeeff, color2: 0x3a9ad8 });
      if (!sh && colors.includes(0x4a4b50)) this.emit('smoke', 5 * n, at, { spread: radius * 0.6, up: [0.8, 2], color: 0x4a4a4e, color2: 0xb8b8bc });
      this.add(pivot, 1000, (k) => { const b = Math.max(0, 1 - k * 3.5); fade(b); }, { keepGeo: true, done: dispose });
    } else if (variant === 'dissolve') {
      let acc = 0;
      this.add(pivot, 650, (k, dt) => {
        if (fig) { fig.position.y = height * 0.35 * k; fig.scale.x = fig.scale.z = (model.userData.figScale?.x ?? 1) * (1 - 0.6 * k); }
        fade(1 - k);
        acc += dt;
        if (acc > 0.025 && k < 0.85) { acc = 0; this.emit('wisp', 2 * n, { x: wp.x, y: height * (0.3 + 0.5 * k), z: wp.z }, { spread: radius * 0.7, up: [1.5, 3], color: colors, color2: 0xffffff }); }
      }, { keepGeo: true, done: dispose });
      this.emit('star', 6 * n, at, { spread: radius, out: 2, up: [1, 3], color: colors });
    } else {
      const axis = new THREE.Vector3(away.z, 0, -away.x).normalize();
      let landed = false;
      this.add(pivot, 820, (k) => {
        const t = k * 820;
        const ang = t < 330 ? (Math.PI / 2) * 0.9 * (t / 330) ** 2 : t < 450 ? (Math.PI / 2) * (0.9 - 0.1 * Math.sin(((t - 330) / 120) * Math.PI)) : (Math.PI / 2) * 0.9;
        pivot.quaternion.setFromAxisAngle(axis, ang);
        if (!landed && t >= 330) {
          landed = true;
          const x = wp.x + away.x * height * 0.6, z = wp.z + away.z * height * 0.6;
          this.emit('dust', 8 * n, { x, y: 0.2, z }, { spread: height * 0.4, out: 2.5, up: [0.3, 1.2], color: 0xc8bfae, color2: 0xece8e0 });
        }
        if (t > 520) { const f = (t - 520) / 300; pivot.position.y = -0.4 * f; fade(1 - f); }
      }, { keepGeo: true, done: dispose });
    }
  }

  // ---------------------------------------------------------------- composite effects by vfx key
  /** Small hit burst on a target. at = {x,y,z}; k = intensity 0.5..2; dir = {x,z} unit (hit travel). */
  impact(key, at, k = 1, dir = null) {
    const V = VFX[key] || VFX.blade, n = Math.round(6 + 6 * k);
    const o = { spread: 0.2, up: [1, 4], out: 3 * k, dir, push: 2.5 };
    switch (key) {
      case 'fire': this.emit('flame', n, at, { ...o, color: V.c2, color2: V.c, up: [1, 3] }); this.emit('smoke', 3, at, { spread: 0.3, up: [0.5, 1.5], color: 0x6a5a50, color2: 0xb0aaa4 }); this.emit('ember', n, at, { ...o, color: V.c2, color2: V.c }); break;
      case 'plague': this.emit('puff', 4, at, { spread: 0.4, up: [0.2, 1], out: 1.4, color: V.c, color2: V.dark, alpha: 0.5 }); this.emit('mote', n, at, { ...o, color: V.c2 }); break;
      case 'lightning': this.emit('spark', n + 4, at, { ...o, out: 6 * k, color: V.c2, color2: V.c }); break;
      case 'bone': case 'thorn': this.emit('shard', n, at, { ...o, color: [V.c, V.c2] }); if (key === 'thorn') this.emit('leaf', 4, at, { ...o, color: [0x6fae2e, 0x4f8a22] }); break;
      case 'steam': this.emit('smoke', 5, at, { spread: 0.3, up: [0.5, 2], out: 2.5, color: 0xe4e7ea, color2: 0xbfc4ca }); this.emit('spark', 4, at, { ...o, color: V.c2 }); break;
      case 'water': this.emit('droplet', n + 4, at, { ...o, up: [3, 6], color: [V.c, V.c2] }); break;
      case 'wind': this.emit('dust', 5, at, { spread: 0.4, out: 3, swirl: 4, color: 0xcfe6e2, color2: 0x9fbcb8 }); this.emit('leaf', 3, at, { ...o, color: 0x9fc7a0 }); break;
      case 'arcane': this.emit('star', n, at, { ...o, out: 2.5, color: V.c2, color2: V.c }); break;
      case 'heal': this.emit('plus', 5, at, { spread: 0.5, up: [1.2, 2.5], color: V.c, color2: V.c2 }); this.emit('mote', 6, at, { spread: 0.5, up: [1, 2.5], color: V.c2 }); return;
      case 'shell': this.emit('shard', n, at, { ...o, color: [0x6a5440, 0x4a423c] }); this.emit('smoke', 4, at, { spread: 0.3, up: [0.4, 1.4], out: 2, color: 0x5a524c, color2: 0xa8a29c }); this.emit('spark', 5, at, { ...o, color: V.c2 }); break;
      default: this.emit('spark', n, at, { ...o, out: 5 * k, color: 0xffd23a, color2: 0xff7a1a }); this.emit('shard', 3, at, { ...o, color: 0x8a939b });
    }
    this.burst(at, V.c2 === 0xffffff ? 0xffcf4a : V.c2, 0.9 + 0.4 * k, 170);
  }
  /** Muzzle flash at a shooter. */
  muzzle(key, at, dir) {
    const V = VFX[key] || VFX.shell;
    this.burst(at, key === 'shell' || key === 'blade' ? 0xffb02e : V.c2, 0.9, 120);
    const o = { cone: { a: Math.atan2(dir.z, dir.x), w: 0.35 }, out: 6, up: [0, 1.2] };
    this.emit(key === 'shell' ? 'spark' : key === 'water' ? 'droplet' : key === 'thorn' ? 'leaf' : 'star', 5, at, { ...o, color: key === 'shell' ? 0xffc23a : V.c2, color2: V.c });
    this.emit('smoke', 3, at, { cone: o.cone, out: 2.5, up: [0.2, 0.8], color: key === 'shell' ? 0x9a948e : V.c, color2: 0xd8d6d2, alpha: 0.45, scale: 0.6 });
  }
  /** Trail particles behind a projectile head, called every frame of its flight. */
  trail(key, at) {
    const V = VFX[key] || VFX.shell;
    switch (key) {
      case 'fire': this.emit('flame', 2, at, { spread: 0.1, up: [0, 0.6], color: V.c2, color2: V.c, scale: 0.6 }); this.emit('smoke', 1, at, { color: 0x6a5a50, color2: 0xc0bab4, scale: 0.6, alpha: 0.4 }); break;
      case 'plague': this.emit('mote', 1, at, { spread: 0.1, color: V.c2 }); this.emit('puff', 1, at, { color: V.c, color2: V.dark, scale: 0.4, alpha: 0.4 }); break;
      case 'water': this.emit('droplet', 2, at, { spread: 0.1, up: [-0.5, 1], color: [V.c, V.c2] }); break;
      case 'thorn': case 'bone': this.emit('shard', 1, at, { spread: 0.05, color: V.c2, scale: 0.6 }); break;
      case 'arcane': case 'lightning': this.emit('star', 2, at, { spread: 0.1, color: V.c2, color2: V.c, scale: 0.6 }); break;
      case 'heal': this.emit('mote', 2, at, { spread: 0.15, color: [V.c, V.c2] }); break;
      case 'wind': this.emit('dust', 1, at, { spread: 0.1, color: 0xd8efec, color2: 0xa8c8c4, scale: 0.5 }); break;
      case 'steam': this.emit('smoke', 1, at, { spread: 0.1, color: 0xe8eaec, color2: 0xc4c8cc, scale: 0.6, alpha: 0.5 }); break;
      default: this.emit('smoke', 1, at, { spread: 0.05, color: 0x8e8882, color2: 0xd8d6d2, scale: 0.4, alpha: 0.45 });
    }
  }
  /**
   * Area effect for a vfx key over a footprint. p = {shape, x, z, radius, angle(rad), length, width, dir(rad)};
   * hits = [{x,z,y}] target points (lightning strikes them). Returns ms until the wave "lands".
   */
  area(key, p, hits = []) {
    const V = VFX[key] || VFX.arcane;
    const R = p.shape === 'circle' ? p.radius : Math.max(1.5, p.length * 0.5);
    const centre = p.shape === 'circle' ? { x: p.x, z: p.z } : { x: p.x + Math.cos(p.dir) * p.length * 0.5, z: p.z + Math.sin(p.dir) * p.length * 0.5 };
    const dir = { x: Math.cos(p.dir ?? 0), z: Math.sin(p.dir ?? 0) };
    const lin = p.shape !== 'circle';
    const n = Math.round(THREE.MathUtils.clamp(R * R * 3, 12, 70));
    // sample n points over the footprint, each with a delay along the wave
    const samples = (m) => Array.from({ length: m }, () => {
      if (p.shape === 'circle') { const a = rnd(0, TAU), r = p.radius * Math.sqrt(Math.random()); return { x: p.x + Math.cos(a) * r, z: p.z + Math.sin(a) * r, delay: (r / p.radius) * 140 }; }
      const t = Math.sqrt(Math.random()) * p.length;
      const w = p.shape === 'cone' ? Math.tan(p.angle / 2) * t : p.width / 2;
      const s = rnd(-w, w);
      return { x: p.x + dir.x * t - dir.z * s, z: p.z + dir.z * t + dir.x * s, delay: (t / p.length) * 260 };
    });
    const at = (q, y = 0.3) => ({ x: q.x, y, z: q.z });
    const spread = (pts, fn) => { for (const q of pts) this.later(q.delay, () => fn(q)); };
    const push = lin ? { dir, push: 5 } : {};
    // Stations: the footprint as a few overlapping discs, so rings, decals and glyphs follow a cone
    // or a line instead of spilling round its centre.
    const stations = [];
    if (!lin) stations.push({ x: centre.x, z: centre.z, r: R, d: 0 });
    else {
      const hwAt = (t) => Math.max(0.8, p.shape === 'cone' ? Math.tan(p.angle / 2) * t * p.length : p.width / 2);
      const m = THREE.MathUtils.clamp(Math.round(p.length / (2 * hwAt(0.6))), 2, 5);
      for (let i = 0; i < m; i++) { const t = (i + 0.7) / (m + 0.2); stations.push({ x: p.x + dir.x * t * p.length, z: p.z + dir.z * t * p.length, r: hwAt(t), d: t * 220 }); }
    }
    const each = (fn) => stations.forEach((st) => this.later(st.d, () => fn(st.x, st.z, st.r)));
    const ringA = (color, r0, r1, ...rest) => each((x, z, r) => this.ring(x, z, color, (r0 * r) / R, (r1 * r) / R, ...rest));
    const decalA = (color, rr, ...rest) => each((x, z, r) => this.decal(x, z, color, (rr * r) / R, ...rest));
    let land = lin ? 200 : 120;
    switch (key) {
      case 'fire':
        ringA(V.c, R * 0.3, R * 1.15, 380, 0.3);
        spread(samples(n), (q) => { this.emit('flame', 2, at(q), { up: [1.5, 4], ...push, color: V.c2, color2: V.c }); this.emit('ember', 1, at(q), { up: [2, 5], out: 1, color: V.c2, color2: V.c }); });
        this.later(160, () => spread(samples(Math.ceil(n / 3)), (q) => this.emit('smoke', 1, at(q, 0.8), { up: [0.6, 1.5], color: 0x5a4a40, color2: 0xc8c2bc, alpha: 0.5 })));
        this.later(80, () => decalA(V.dark, R * 0.95, 1700, 0.32));
        break;
      case 'plague':
        spread(samples(Math.ceil(n * 0.8)), (q) => { this.emit('puff', 1, at(q, 0.4), { up: [0.1, 0.6], out: 0.6, ...(lin ? { dir, push: 2 } : {}), color: V.c, color2: V.dark, alpha: 0.55, life: [0.8, 1.2] }); this.emit('mote', 1, at(q), { up: [0.5, 1.5], color: V.c2 }); });
        ringA(V.c, R * 0.5, R * 1.05, 500, 0.3, 0.06, 0.7);
        this.later(60, () => decalA(V.c, R * 1.1, 1900, 0.4));
        land = lin ? 220 : 160;
        break;
      case 'shell': {
        const pts = p.shape === 'circle' ? [{ x: p.x, z: p.z }] : samples(3);
        land = 230;
        for (const [i, q] of pts.entries()) {
          const d = i * 70, top = new THREE.Vector3(q.x - 3, 14, q.z - 2);
          const shell = new THREE.Mesh(geo('shellG', () => { const s = new THREE.SphereGeometry(0.28, 8, 6); s.userData.shared = true; return s; }), new THREE.MeshBasicMaterial({ color: 0x2a2826 }));
          shell.visible = false;
          this.add(shell, d + 230, (k, dt, it) => {
            const u = THREE.MathUtils.clamp((it.t * 1000 - d) / 230, 0, 1); shell.visible = u > 0 && u < 1;
            shell.position.set(top.x + (q.x - top.x) * u, top.y * (1 - u * u), top.z + (q.z - top.z) * u);
            if (shell.visible) this.trail('shell', shell.position);
          });
          this.later(d + 230, () => {
            const rr = p.shape === 'circle' ? p.radius : 1.6;
            this.burst({ x: q.x, y: 0.9, z: q.z }, V.c, Math.min(3.2, rr * 1.1 + 0.6), 200);
            this.glow({ x: q.x, y: 0.6, z: q.z }, V.c2, rr * 2.2, 260, 0.6);
            this.ring(q.x, q.z, 0x6a5a48, rr * 0.3, rr * 1.25, 420, 0.3);
            this.emit('shard', 14, { x: q.x, y: 0.3, z: q.z }, { spread: rr * 0.4, out: 6, up: [4, 9], color: [0x6a5440, 0x5a4a3a, 0x8a7a60] });
            this.emit('smoke', 10, { x: q.x, y: 0.5, z: q.z }, { spread: rr * 0.6, out: 2.5, up: [0.8, 2.5], color: 0x4a423c, color2: 0xb8b2ac });
            this.emit('spark', 10, { x: q.x, y: 0.5, z: q.z }, { out: 8, up: [2, 6], color: V.c2, color2: V.c });
            this.decal(q.x, q.z, V.dark, rr * 1.1, 1800, 0.5);
          });
        }
        break;
      }
      case 'lightning': {
        const strikes = hits.length ? hits.slice(0, 6) : samples(Math.min(4, Math.max(2, Math.round(R)))).map((q) => ({ x: q.x, z: q.z, y: 0 }));
        strikes.forEach((q, i) => this.later(i * 45, () => {
          const end = new THREE.Vector3(q.x, (q.y ?? 0) + 0.6, q.z);
          this.bolt(new THREE.Vector3(q.x + rnd(-2, 2), 13, q.z + rnd(-2, 2)), end, { width: 0.34, forks: 2 });
          this.emit('spark', 10, end, { out: 7, up: [1, 5], color: V.c2, color2: V.c });
          this.burst({ x: q.x, y: 0.8, z: q.z }, V.c2, 1.6, 160);
          this.decal(q.x, q.z, V.dark, 0.9, 1400, 0.45);
        }));
        if (lin) this.bolt(new THREE.Vector3(p.x + dir.x * 0.8, 1.2, p.z + dir.z * 0.8), new THREE.Vector3(p.x + dir.x * p.length, 0.9, p.z + dir.z * p.length), { width: 0.4, forks: 3, jag: 0.5, life: 260 });
        for (let i = 1; i < strikes.length; i++) { const a = strikes[i - 1], b = strikes[i]; this.later(60 + i * 45, () => this.bolt(new THREE.Vector3(a.x, 1, a.z), new THREE.Vector3(b.x, 1, b.z), { width: 0.18, jag: 0.4, forks: 0, life: 200 })); }
        ringA(V.c, R * 0.2, R * 1.1, 320, 0.2);
        land = 60;
        break;
      }
      case 'bone': case 'thorn': {
        const pts = samples(Math.ceil(n * (key === 'bone' ? 0.7 : 0.6)));
        this.spikes(pts, key === 'bone' ? { color: V.c, color2: V.c2, h: 1.5, r: 0.17, lean: 0.3 } : { color: V.c, color2: V.c2, h: 1.7, r: 0.15, lean: 0.55 });
        spread(pts.filter((_, i) => i % 2 === 0), (q) => this.emit(key === 'bone' ? 'shard' : 'leaf', 2, at(q), { up: [2, 5], out: 2, color: key === 'bone' ? [V.c, V.c2] : [0x6fae2e, 0x4f8a22, 0x8fbf3a] }));
        spread(pts.filter((_, i) => i % 3 === 0), (q) => this.emit('dust', 1, at(q, 0.2), { out: 1, color: 0xb8ad98, color2: 0xe0dacd }));
        ringA(V.dark, R * 0.3, R * 1.05, 360, 0.18, 0.06, 0.6);
        break;
      }
      case 'steam':
        spread(samples(n), (q) => this.emit('smoke', 1, at(q, 0.4), { out: 3, up: [0.5, 2.5], ...push, color: 0xf0f1f2, color2: 0xb8bec4, alpha: 0.65, scale: 1.2 }));
        ringA(0x9aa2aa, R * 0.3, R * 1.2, 420, 0.35, 0.06, 0.7);
        this.emit('spark', 10, { x: centre.x, y: 0.5, z: centre.z }, { spread: R * 0.5, out: 5, up: [1, 4], color: V.c2, color2: 0xa06a20 });
        decalA(0x9aa0a6, R, 1300, 0.3);
        break;
      case 'water':
        ringA(V.c, R * 0.2, R * 1.2, 460, 0.45, 0.08, 0.85);
        this.later(90, () => ringA(V.c2, R * 0.1, R * 0.9, 420, 0.3, 0.09, 0.8));
        spread(samples(n), (q) => this.emit('droplet', 2, at(q), { up: [3.5, 7], out: 1.5, ...push, color: [V.c, V.c2, 0x5ab0f0] }));
        this.later(120, () => decalA(V.c, R * 1.05, 1500, 0.35));
        break;
      case 'wind':
        each((x, z, r) => { for (let i = 0; i < (lin ? 2 : 4); i++) this.swirl(x, z, i % 2 ? V.c : V.dark, r * (0.55 + 0.15 * i), 0.3 + i * 0.4, i * 1.6, 520 - i * 40); });
        for (let i = 0; i < n; i++) {
          const a = rnd(0, TAU), r = R * rnd(0.2, 1);
          const q = { x: centre.x + Math.cos(a) * r, y: rnd(0.2, 1.8), z: centre.z + Math.sin(a) * r };
          const tang = { x: -Math.sin(a) * 7, z: Math.cos(a) * 7 };
          this.later(rnd(0, 160), () => this.p.spawn(i % 3 ? 'dust' : 'leaf', q, { x: tang.x + (lin ? dir.x * 6 : 0) - Math.cos(a) * 2, y: rnd(0.5, 2.5), z: tang.z + (lin ? dir.z * 6 : 0) - Math.sin(a) * 2 }, i % 3 ? 0x9fd2ca : 0x6fa86a, i % 3 ? 0x6f9a94 : null, { scale: i % 3 ? 0.8 : 1, alpha: 0.7 }));
        }
        ringA(V.c, R * 1.1, R * 0.3, 420, 0.2, 0.06, 0.8);
        this.later(120, () => ringA(V.c2, R * 1.2, R * 0.2, 380, 0.15, 0.07, 0.9));
        land = 150;
        break;
      case 'arcane':
        each((x, z, r) => this.glyph(x, z, V.c, r * 1.05, 650));
        spread(samples(Math.ceil(n * 0.6)), (q) => this.emit('star', 1, at(q, 0.2), { up: [1.5, 3.5], color: V.c2, color2: V.c }));
        this.later(170, () => { ringA(V.c, R * 0.1, R * 1.15, 300, 0.25); each((x, z, r) => this.burst({ x, y: 0.8, z }, V.c2, Math.min(4, r * 1.2), 200)); });
        land = 180;
        break;
      case 'heal':
        each((x, z, r) => this.column(x, z, V.c, r * 0.9, 4, 650, 0.4));
        spread(samples(Math.ceil(n * 0.6)), (q) => this.emit(Math.random() < 0.4 ? 'plus' : 'mote', 1, at(q, 0.2), { up: [1.5, 3], color: V.c, color2: V.c2 }));
        ringA(V.c2, R * 0.3, R * 1.05, 500, 0.2, 0.06, 0.8);
        break;
      case 'blade': default: {
        const pts = samples(Math.min(5, Math.max(2, Math.round(R * 1.2))));
        pts.forEach((q, i) => this.later(i * 50, () => { this.slash({ x: q.x, y: 1.1, z: q.z }, 0x5d6b7c, 2.2, 200, rnd(-1, 1)); this.emit('spark', 5, at(q, 1), { out: 5, up: [1, 3], color: 0xffd23a, color2: 0xff7a1a }); }));
        ringA(V.c, R * 0.3, R * 1.05, 320, 0.15);
      }
    }
    return land;
  }
}
