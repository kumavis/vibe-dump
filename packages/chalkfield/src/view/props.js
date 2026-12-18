// Procedural set-dressing props in a weathered wood / iron / stone palette.
// Each prop is designed inside a unit circle and scaled by the obstacle radius,
// so it always sits within its blocking footprint.
import * as THREE from 'three';

const WOOD = [0x8b6a47, 0x7d5d3c, 0x957552, 0x6e5236];
const IRON = 0x4c4c50, RUST = 0x7a4a30, STONE = 0xb8b2a6, STONE2 = 0xa49e92;

function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

class PB {
  constructor(seed) { this.g = new THREE.Group(); this.r = rng(seed); this.cache = new Map(); }
  m(color, o = {}) {
    const key = color + '|' + (o.m ?? 0);
    if (!this.cache.has(key)) this.cache.set(key, new THREE.MeshStandardMaterial({ color, roughness: o.r ?? 0.9, metalness: o.m ?? 0, flatShading: true }));
    return this.cache.get(key);
  }
  wood() { return this.m(WOOD[Math.floor(this.r() * WOOD.length)]); }
  add(geo, mat, p, r, parent = this.g) {
    const mesh = new THREE.Mesh(geo, typeof mat === 'number' ? this.m(mat) : mat);
    mesh.position.set(...p);
    if (r) mesh.rotation.set(...r);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }
  beam(a, b, w, h, mat, parent = this.g) {
    const A = new THREE.Vector3(...a), Bv = new THREE.Vector3(...b);
    const mesh = this.add(new THREE.BoxGeometry(w, h, A.distanceTo(Bv)), mat, [0, 0, 0], null, parent);
    mesh.position.copy(A).add(Bv).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), Bv.clone().sub(A).normalize());
    return mesh;
  }
  group(p = [0, 0, 0], r = [0, 0, 0], parent = this.g) { const g = new THREE.Group(); g.position.set(...p); g.rotation.set(...r); parent.add(g); return g; }

  crate(s, p, ry, parent) {
    const g = this.group(p, [0, ry, 0], parent);
    this.add(new THREE.BoxGeometry(s * 0.94, s * 0.94, s * 0.94), this.wood(), [0, s / 2, 0], null, g);
    const fr = this.m(0x5c4330), t = s * 0.09, h = s / 2;
    for (const x of [-1, 1]) for (const z of [-1, 1]) this.add(new THREE.BoxGeometry(t, s, t), fr, [x * (h - t / 2), h, z * (h - t / 2)], null, g);
    for (const y of [t / 2, s - t / 2]) {
      for (const z of [-1, 1]) this.add(new THREE.BoxGeometry(s, t, t), fr, [0, y, z * (h - t / 2)], null, g);
      for (const x of [-1, 1]) this.add(new THREE.BoxGeometry(t, t, s), fr, [x * (h - t / 2), y, 0], null, g);
    }
    this.add(new THREE.BoxGeometry(s * 1.0, t * 0.7, t * 0.7), this.m(IRON, { m: 0.4 }), [0, h, h + 0.01], [0, 0, 0.78], g);
    return g;
  }
  barrel(r, h, p, rot, parent) {
    const pts = [];
    for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push(new THREE.Vector2(r * (0.82 + 0.18 * Math.sin(t * Math.PI)), t * h)); }
    const g = this.group(p, rot, parent);
    this.add(new THREE.LatheGeometry(pts, 12), this.wood(), [0, 0, 0], null, g);
    this.add(new THREE.CircleGeometry(r * 0.82, 12), this.m(0x5c4330), [0, h - 0.005, 0], [-Math.PI / 2, 0, 0], g);
    for (const y of [0.15, 0.5, 0.85]) {
      const rr = r * (0.82 + 0.18 * Math.sin(y * Math.PI)) + 0.012;
      this.add(new THREE.TorusGeometry(rr, r * 0.05, 4, 16), this.m(IRON, { m: 0.4 }), [0, y * h, 0], [Math.PI / 2, 0, 0], g);
    }
    return g;
  }
  wheel(R, p, rot, parent, spokes = 8, broken = 0) {
    const g = this.group(p, rot, parent);
    const w = this.m(0x6e5236);
    this.add(new THREE.TorusGeometry(R, R * 0.09, 5, 20, Math.PI * 2 - broken), w, [0, 0, 0], null, g);
    this.add(new THREE.TorusGeometry(R * 1.02, R * 0.04, 4, 20, Math.PI * 2 - broken), this.m(IRON, { m: 0.4 }), [0, 0, 0], null, g);
    this.add(new THREE.CylinderGeometry(R * 0.16, R * 0.16, R * 0.3, 8), this.m(IRON, { m: 0.4 }), [0, 0, 0], [Math.PI / 2, 0, 0], g);
    for (let i = 0; i < spokes; i++) {
      const a = (i / spokes) * Math.PI * 2;
      if (broken && a > Math.PI * 2 - broken - 0.2) continue;
      this.beam([0, 0, 0], [Math.cos(a) * R, Math.sin(a) * R, 0], R * 0.08, R * 0.08, w, g);
    }
    return g;
  }
  rock(s, p) {
    const m = this.add(new THREE.DodecahedronGeometry(s, 0), this.r() > 0.5 ? STONE : STONE2, p, [this.r() * 3, this.r() * 3, this.r() * 3]);
    m.scale.set(1, 0.6 + this.r() * 0.3, 1);
    return m;
  }
}

const builders = {
  crate(b) {
    b.crate(0.9, [-0.3, 0, -0.2], 0.25);
    b.crate(0.75, [0.48, 0, 0.3], -0.4);
    b.crate(0.65, [-0.3, 0.9, -0.15], 0.6);
    b.add(new THREE.BoxGeometry(0.9, 0.05, 0.2), b.wood(), [0.35, 0.03, -0.55], [0, 0.9, 0]);
  },
  barrels(b) {
    b.barrel(0.32, 0.95, [-0.35, 0, -0.25], [0, 0, 0]);
    b.barrel(0.3, 0.9, [0.3, 0, -0.35], [0, 1, 0]);
    b.barrel(0.32, 0.95, [-0.05, 0, 0.3], [0, 0.4, 0]);
    b.barrel(0.28, 0.85, [0.35, 0.28, 0.45], [Math.PI / 2, 0, 1.2]);
  },
  ballista(b) {
    const wd = b.m(0x7d5d3c), dk = b.m(0x5c4330), ir = b.m(IRON, { m: 0.4 });
    // tipped base frame
    b.beam([-0.7, 0.1, -0.4], [0.7, 0.1, -0.4], 0.14, 0.14, wd);
    b.beam([-0.7, 0.1, 0.4], [0.6, 0.1, 0.4], 0.14, 0.14, wd);
    b.beam([-0.6, 0.1, -0.5], [-0.6, 0.1, 0.5], 0.14, 0.14, dk);
    b.beam([0.55, 0.1, -0.5], [0.55, 0.1, 0.5], 0.14, 0.14, dk);
    b.beam([0, 0.1, -0.4], [0.05, 0.75, 0], 0.1, 0.1, dk);
    b.beam([0, 0.1, 0.4], [0.05, 0.75, 0], 0.1, 0.1, dk);
    // main stock, slumped
    b.beam([-0.85, 0.25, 0.05], [0.7, 0.9, -0.05], 0.16, 0.12, wd);
    b.add(new THREE.BoxGeometry(0.22, 0.28, 0.4), ir, [0.55, 0.85, -0.05], [0, 0, 0.4]);
    // one bow arm intact, one snapped on the ground
    b.beam([0.6, 0.9, -0.05], [0.4, 1.0, -0.85], 0.08, 0.1, dk);
    b.beam([0.62, 0.88, 0.05], [0.58, 0.85, 0.35], 0.08, 0.1, dk);
    b.beam([0.2, 0.05, 0.55], [0.75, 0.05, 0.85], 0.08, 0.1, dk);
    b.beam([0.4, 1.0, -0.85], [-0.3, 0.55, -0.05], 0.015, 0.015, b.m(0xd9cfb8));
    b.wheel(0.32, [-0.7, 0.32, -0.62], [0, 0, 0.1], b.g, 6);
    b.wheel(0.32, [-0.25, 0.05, 0.72], [Math.PI / 2, 0, 0.3], b.g, 6, 1.2);
    // spent bolt
    b.beam([-0.4, 0.04, -0.85], [0.35, 0.04, -0.72], 0.04, 0.04, wd);
    b.add(new THREE.ConeGeometry(0.06, 0.16, 4), ir, [0.42, 0.04, -0.71], [0, 0, -Math.PI / 2]);
  },
  wheel(b) { // broken cart, one wheel on, one flat on the ground
    const wd = b.m(0x7d5d3c), dk = b.m(0x5c4330);
    const bed = b.group([0, 0, 0], [0, 0, 0.32]);
    for (let i = 0; i < 4; i++) b.add(new THREE.BoxGeometry(1.25, 0.06, 0.24), i % 2 ? wd : b.wood(), [0.05, 0.25, -0.38 + i * 0.25], null, bed);
    b.beam([-0.55, 0.18, -0.5], [0.65, 0.18, -0.5], 0.08, 0.1, dk, bed);
    b.beam([-0.55, 0.18, 0.5], [0.65, 0.18, 0.5], 0.08, 0.1, dk, bed);
    for (const x of [-0.55, 0.65]) b.beam([x, 0.25, -0.5], [x, 0.6, -0.5], 0.07, 0.07, dk, bed);
    b.wheel(0.48, [0.42, 0.48, -0.62], [0, 0, 0.2], b.g, 8);
    b.wheel(0.42, [-0.25, 0.07, 0.6], [Math.PI / 2, 0, 0.5], b.g, 8);
    b.beam([0.4, 0.06, 0.05], [0.9, 0.06, 0.4], 0.1, 0.1, dk);
  },
  pillar(b) {
    const st = b.m(STONE), st2 = b.m(STONE2);
    b.add(new THREE.BoxGeometry(1.0, 0.2, 1.0), st2, [-0.15, 0.1, -0.1], [0, 0.3, 0]);
    b.add(new THREE.CylinderGeometry(0.36, 0.4, 0.9, 10), st, [-0.15, 0.65, -0.1]);
    b.add(new THREE.CylinderGeometry(0.33, 0.36, 0.8, 10), st2, [-0.15, 1.5, -0.1], [0.05, 0, 0.06]);
    b.add(new THREE.CylinderGeometry(0.18, 0.33, 0.35, 7), st, [-0.12, 2.05, -0.1], [0.2, 0, -0.15]);
    b.add(new THREE.CylinderGeometry(0.33, 0.36, 0.8, 10), st, [0.5, 0.33, 0.45], [Math.PI / 2, 0, 0.9]);
    for (let i = 0; i < 6; i++) b.rock(0.08 + b.r() * 0.12, [-0.7 + b.r() * 1.4, 0.05, -0.7 + b.r() * 1.4]);
  },
  palisade(b) {
    const ir = b.m(IRON, { m: 0.4 });
    for (let i = 0; i < 7; i++) {
      const x = -0.8 + i * 0.27, h = 1.1 + b.r() * 0.6, lean = (b.r() - 0.5) * 0.25;
      if (i === 4) { b.beam([x, 0.1, 0.2], [x + 0.7, 0.12, 0.6], 0.16, 0.16, b.wood()); continue; }
      b.add(new THREE.CylinderGeometry(0.1, 0.12, h, 6), b.wood(), [x, h / 2, 0], [lean, 0, lean * 0.5]);
      b.add(new THREE.ConeGeometry(0.1, 0.25, 6), b.wood(), [x, h + 0.12, 0], [lean, 0, lean * 0.5]);
    }
    b.beam([-0.85, 0.65, 0.12], [0.85, 0.7, 0.12], 0.08, 0.1, b.m(0x5c4330));
    b.beam([-0.85, 0.3, 0.12], [0.85, 0.28, 0.12], 0.04, 0.04, ir);
  },
  siegeTower(b) { // half-collapsed wooden siege tower on a wheeled chassis
    const wd = b.m(0x7d5d3c), dk = b.m(0x5c4330), ir = b.m(IRON, { m: 0.4 });
    const t = b.group([0, 0, 0], [0, 0, 0.06]);
    for (const x of [-0.45, 0.45]) for (const z of [-0.45, 0.45]) b.beam([x, 0.25, z], [x * 0.8, 2.6, z * 0.8], 0.12, 0.12, dk, t);
    for (const y of [0.3, 1.1, 1.9]) {
      const s = 1 - y * 0.08;
      for (const z of [-0.45, 0.45]) b.beam([-0.5 * s, y, z * s], [0.5 * s, y, z * s], 0.09, 0.09, wd, t);
      for (const x of [-0.45, 0.45]) b.beam([x * s, y, -0.5 * s], [x * s, y, 0.5 * s], 0.09, 0.09, wd, t);
    }
    for (let i = 0; i < 5; i++) b.add(new THREE.BoxGeometry(0.16, 1.5, 0.04), b.wood(), [-0.3 + i * 0.15, 1.05 + (i % 2) * 0.1, 0.42], [0, 0, (i - 2) * 0.04], t);
    b.beam([-0.4, 1.9, -0.4], [0.4, 2.6, 0.38], 0.07, 0.07, dk, t);
    b.add(new THREE.BoxGeometry(0.9, 0.06, 0.6), wd, [0.05, 2.62, -0.05], [0.25, 0, 0.1], t);
    b.add(new THREE.BoxGeometry(0.85, 0.06, 0.08), ir, [0, 1.12, 0.47], null, t);
    for (const x of [-0.5, 0.5]) for (const z of [-0.55, 0.55]) if (!(x > 0 && z > 0)) b.wheel(0.26, [x, 0.26, z], [0, 0, 0], b.g, 6);
    b.wheel(0.26, [0.75, 0.04, 0.7], [Math.PI / 2, 0, 0.4], b.g, 6, 1.4);
    for (let i = 0; i < 3; i++) b.add(new THREE.BoxGeometry(0.7, 0.05, 0.14), b.wood(), [-0.55 + i * 0.3, 0.03, 0.8 - i * 0.1], [0, 0.7 * i, 0]);
  },
  barricade(b) { // cheval-de-frise: a log bristling with crossed stakes, iron-shod
    const dk = b.m(0x5c4330), ir = b.m(IRON, { m: 0.4 });
    b.add(new THREE.CylinderGeometry(0.13, 0.13, 1.8, 8), b.wood(), [0, 0.55, 0], [0, 0, Math.PI / 2]);
    for (let i = 0; i < 5; i++) {
      const x = -0.75 + i * 0.375;
      for (const s of [1, -1]) {
        const a = s * 0.75 + (i % 2 ? 0.1 : -0.1);
        b.beam([x, 0.55 - Math.cos(a) * 0.65, -Math.sin(a) * 0.65], [x, 0.55 + Math.cos(a) * 0.6, Math.sin(a) * 0.6], 0.08, 0.08, i === 2 && s > 0 ? dk : b.wood());
        b.add(new THREE.ConeGeometry(0.06, 0.2, 4), ir, [x, 0.55 + Math.cos(a) * 0.68, Math.sin(a) * 0.68], [a, 0, 0]);
      }
    }
    for (const x of [-0.85, 0.85]) b.add(new THREE.TorusGeometry(0.14, 0.03, 4, 10), ir, [x, 0.55, 0], [0, Math.PI / 2, 0]);
  },
  rocks(b) {
    b.rock(0.55, [-0.2, 0.2, -0.1]);
    b.rock(0.4, [0.45, 0.15, 0.3]);
    b.rock(0.3, [0.3, 0.1, -0.5]);
    b.rock(0.25, [-0.55, 0.08, 0.5]);
  },
};
const ALIAS = { tower: 'siegeTower', siege_tower: 'siegeTower', chevaldefrise: 'barricade', crates: 'crate', barrel: 'barrels', cart: 'wheel', siege: 'ballista', column: 'pillar', stakes: 'palisade', rock: 'rocks' };

export const PROP_KEYS = Object.keys(builders);

/** buildProp(prop, radius, seed, rot?) -> THREE.Group sized to fit inside `radius`; rot = yaw (radians). */
export function buildProp(prop, radius = 1.5, seed = 1, rot = null) {
  const key = builders[prop] ? prop : ALIAS[prop] || 'rocks';
  const b = new PB(seed * 7919 + key.length);
  builders[key](b);
  // normalise: fit the prop's horizontal footprint inside the unit circle
  const bb = new THREE.Box3().setFromObject(b.g);
  let reach = 0;
  for (const x of [bb.min.x, bb.max.x]) for (const z of [bb.min.z, bb.max.z]) reach = Math.max(reach, Math.hypot(x, z));
  const s = radius * Math.min(1, 0.95 / reach);
  b.g.scale.setScalar(s);
  b.g.rotation.y = rot ?? (seed * 2.399) % (Math.PI * 2);
  b.g.userData.prop = key;
  return b.g;
}
