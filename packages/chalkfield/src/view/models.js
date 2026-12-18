// Procedural low-poly miniatures. Every model is designed for a base of
// radius 1 (local +z = forward, y = 0 on the ground) and scaled by `radius`.
import * as THREE from 'three';

export const TEAM = [0xd8432a, 0x139d8f];
export const NEUTRAL = 0x9b9b98;
export const teamColor = (owner) => (owner === 0 || owner === 1 ? TEAM[owner] : NEUTRAL);

const P = {
  bone: 0xeadfc4, boneDark: 0xc8b991, cloth: 0x3b3443, clothDark: 0x2a2530, flesh: 0x87957a,
  plague: 0x8f9c58, leather: 0x5b4330, ghost: 0xd2eef0, brass: 0xc99a3e, copper: 0xb5683c,
  steel: 0x8a939b, iron: 0x4a4b50, wood: 0x7a5232, skin: 0xe0b48e, navy: 0x4a5663, stone: 0x9d978c,
  green: 0x8cff4a, cyan: 0x6fe7ff, amber: 0xffa53a, red: 0xff4a3a,
};

const geoCache = new Map();
const G = (key, make) => (geoCache.has(key) ? geoCache.get(key) : (geoCache.set(key, make()), geoCache.get(key)));
const box = (w, h, d) => G(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d));
const cyl = (rt, rb, h, s = 8, open = false) => G(`c${rt},${rb},${h},${s},${open}`, () => new THREE.CylinderGeometry(rt, rb, h, s, 1, open));
const sph = (r, ws = 8, hs = 6) => G(`s${r},${ws},${hs}`, () => new THREE.SphereGeometry(r, ws, hs));
const cone = (r, h, s = 8) => G(`k${r},${h},${s}`, () => new THREE.ConeGeometry(r, h, s));
const tor = (R, t, rs = 6, ts = 16) => G(`t${R},${t},${rs},${ts}`, () => new THREE.TorusGeometry(R, t, rs, ts));
const arc = (R, t, a) => G(`a${R},${t},${a}`, () => new THREE.TorusGeometry(R, t, 4, 16, a));
const hemi = (r) => G(`h${r}`, () => new THREE.SphereGeometry(r, 10, 5, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2));
const UP = new THREE.Vector3(0, 1, 0);

// Builder: per-model materials (so the view can tint/fade one model alone).
class B {
  constructor(owner) {
    this.g = new THREE.Group();
    this.mats = new Map();
    this.team = teamColor(owner);
    this.spin = [];
  }
  m(color, o = {}) {
    const key = `${color}|${o.e ?? ''}|${o.m ?? ''}|${o.t ?? ''}|${o.r ?? ''}`;
    if (!this.mats.has(key)) {
      this.mats.set(key, new THREE.MeshStandardMaterial({
        color, roughness: o.r ?? 0.78, metalness: o.m ?? 0, flatShading: true,
        emissive: o.e != null ? o.e : 0x000000, emissiveIntensity: o.ei ?? (o.e != null ? 1 : 0),
        transparent: o.t != null, opacity: o.t ?? 1, depthWrite: o.t == null,
      }));
    }
    return this.mats.get(key);
  }
  add(geo, mat, p = [0, 0, 0], r = null, s = null, parent = this.g) {
    const mesh = new THREE.Mesh(geo, typeof mat === 'number' ? this.m(mat) : mat);
    mesh.position.set(p[0], p[1], p[2]);
    if (r) mesh.rotation.set(r[0], r[1], r[2]);
    if (s) typeof s === 'number' ? mesh.scale.setScalar(s) : mesh.scale.set(s[0], s[1], s[2]);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }
  // cylinder between two points (arms, legs, staffs, struts)
  limb(a, b, r, mat, parent = this.g, rb = r) {
    const A = new THREE.Vector3(...a), Bv = new THREE.Vector3(...b);
    const len = A.distanceTo(Bv);
    const mesh = this.add(cyl(rb, r, 1, 6), mat, [0, 0, 0], null, null, parent);
    mesh.scale.set(1, len, 1);
    mesh.position.copy(A).add(Bv).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(UP, Bv.clone().sub(A).normalize());
    return mesh;
  }
  joint(a, b, c, r, mat, parent) { this.limb(a, b, r, mat, parent); this.limb(b, c, r * 0.9, mat, parent); this.add(sph(r * 1.15, 6, 4), mat, b, null, null, parent); }
  group(p = [0, 0, 0], parent = this.g) { const g = new THREE.Group(); g.position.set(...p); parent.add(g); return g; }
  eyes(y, z, sep, color, r = 0.045, parent) {
    const mt = this.m(color, { e: color, ei: 1.6 });
    this.add(sph(r, 6, 4), mt, [-sep, y, z], null, null, parent);
    this.add(sph(r, 6, 4), mt, [sep, y, z], null, null, parent);
  }
  stand(h) { // clear acrylic flight stand for flyers
    this.add(cyl(0.05, 0.05, h, 6), this.m(0xeaf6ff, { t: 0.35, r: 0.1 }), [0, 0.2 + h / 2, 0]);
  }
}

function base(b) {
  b.add(cyl(1, 1.04, 0.16, 28), 0x3b3a38, [0, 0.08, 0]);
  b.add(cyl(0.93, 0.95, 0.03, 28), 0x8f887b, [0, 0.175, 0]);
  const rim = b.m(b.team, { e: b.team, ei: 0.35, r: 0.5 });
  b.add(tor(0.98, 0.075, 6, 36), rim, [0, 0.17, 0], [-Math.PI / 2, 0, 0]);
  b.add(cyl(1.07, 1.09, 0.07, 28), rim, [0, 0.035, 0]);
}

const Y = 0.19; // top of base
const T = Math.PI;

const builders = {
  pawn(b) {
    b.add(cyl(0.22, 0.5, 1.2, 10), 0x6f6a64, [0, Y + 0.6, 0]);
    b.add(sph(0.3, 10, 8), 0x6f6a64, [0, Y + 1.45, 0]);
    b.add(tor(0.3, 0.06, 6, 12), b.team, [0, Y + 1.15, 0], [-T / 2, 0, 0]);
  },

  // ---------------------------------------------------------- Ashen Covenant
  necromancer(b) {
    const cl = P.cloth;
    b.add(cyl(0.26, 0.62, 1.55, 7), cl, [0, Y + 0.78, 0]);
    b.add(cyl(0.44, 0.52, 0.24, 7), b.team, [0, Y + 1.58, 0]);
    b.add(cone(0.36, 0.78, 7), P.clothDark, [0, Y + 2.08, -0.05], [-0.18, 0, 0]);
    b.add(sph(0.2, 8, 6), P.bone, [0, Y + 1.88, 0.1]);
    b.eyes(Y + 1.92, 0.27, 0.07, P.green);
    b.limb([0.36, Y + 1.55, 0], [0.55, Y + 1.25, 0.25], 0.09, cl);
    b.limb([-0.36, Y + 1.55, 0], [-0.4, Y + 1.15, 0.3], 0.09, cl);
    b.add(sph(0.08, 6, 4), P.bone, [-0.4, Y + 1.1, 0.33]);
    b.limb([0.6, Y, 0.28], [0.6, Y + 2.75, 0.28], 0.045, P.wood);
    b.add(sph(0.15, 8, 6), P.bone, [0.6, Y + 2.8, 0.28]);
    b.add(cone(0.05, 0.3, 5), P.bone, [0.5, Y + 2.95, 0.28], [0, 0, 0.7]);
    b.add(cone(0.05, 0.3, 5), P.bone, [0.7, Y + 2.95, 0.28], [0, 0, -0.7]);
    b.add(sph(0.11, 8, 6), b.m(P.green, { e: P.green, ei: 1.4, t: 0.85 }), [0.6, Y + 3.12, 0.28]);
    for (let i = 0; i < 5; i++) b.add(cone(0.12, 0.28, 4), cl, [Math.cos(i * 1.3) * 0.55, Y + 0.08, Math.sin(i * 1.3) * 0.55], [T, i, 0]);
  },
  skeleton(b) {
    const bo = P.bone;
    b.limb([0.13, Y + 0.95, 0], [0.15, Y + 0.05, 0.05], 0.055, bo);
    b.limb([-0.13, Y + 0.95, 0], [-0.17, Y + 0.05, -0.05], 0.055, bo);
    b.add(box(0.36, 0.14, 0.2), bo, [0, Y + 0.97, 0]);
    b.limb([0, Y + 0.97, -0.02], [0, Y + 1.6, 0], 0.05, P.boneDark);
    b.add(cyl(0.24, 0.16, 0.42, 6, true), b.m(bo, { r: 0.7 }), [0, Y + 1.38, 0]);
    b.add(sph(0.2, 8, 6), bo, [0, Y + 1.82, 0.03]);
    b.add(box(0.2, 0.08, 0.16), bo, [0, Y + 1.67, 0.08]);
    b.eyes(Y + 1.85, 0.2, 0.07, 0x1a1a1a, 0.05);
    b.add(box(0.6, 0.08, 0.14), bo, [0, Y + 1.6, 0]);
    b.joint([0.3, Y + 1.58, 0], [0.38, Y + 1.25, 0.1], [0.35, Y + 1.3, 0.42], 0.045, bo);
    b.add(box(0.07, 0.95, 0.03), b.m(P.steel, { m: 0.5, r: 0.4 }), [0.35, Y + 1.78, 0.45], [0.25, 0, 0]);
    b.add(box(0.26, 0.05, 0.06), P.iron, [0.35, Y + 1.32, 0.42]);
    b.joint([-0.3, Y + 1.58, 0], [-0.4, Y + 1.25, 0.05], [-0.36, Y + 1.15, 0.3], 0.045, bo);
    b.add(cyl(0.34, 0.34, 0.06, 8), P.iron, [-0.38, Y + 1.2, 0.36], [T / 2, 0, 0]);
    b.add(cyl(0.2, 0.2, 0.07, 8), b.team, [-0.38, Y + 1.2, 0.37], [T / 2, 0, 0]);
  },
  ghoul(b) {
    const fl = P.flesh;
    for (const s of [1, -1]) {
      b.joint([s * 0.2, Y + 0.75, -0.15], [s * 0.25, Y + 0.42, 0.18], [s * 0.22, Y + 0.03, -0.05], 0.08, fl);
      b.joint([s * 0.36, Y + 1.25, 0.25], [s * 0.55, Y + 0.85, 0.5], [s * 0.45, Y + 0.12, 0.78], 0.07, fl);
      for (const k of [-1, 0, 1]) b.add(cone(0.03, 0.18, 4), P.boneDark, [s * 0.45 + k * 0.06, Y + 0.05, 0.88], [T / 2, 0, 0]);
    }
    b.add(sph(0.45, 9, 7), fl, [0, Y + 1.05, 0.12], [0.6, 0, 0], [1, 0.8, 1.25]);
    for (let i = 0; i < 4; i++) b.add(cone(0.06, 0.16, 4), P.boneDark, [0, Y + 1.32 + i * 0.05, -0.25 + i * 0.16], [-0.6, 0, 0]);
    b.add(sph(0.22, 8, 6), fl, [0, Y + 1.2, 0.62], null, [1, 0.9, 1.1]);
    b.add(box(0.26, 0.08, 0.24), P.boneDark, [0, Y + 1.05, 0.68], [0.3, 0, 0]);
    b.eyes(Y + 1.27, 0.82, 0.08, 0xffe066, 0.04);
    b.add(box(0.5, 0.3, 0.06), b.team, [0, Y + 0.68, 0.33], [0.2, 0, 0]);
  },
  bonehound(b) {
    const bo = P.bone;
    b.add(cyl(0.27, 0.22, 0.95, 7, true), b.m(bo), [0, Y + 0.85, -0.05], [T / 2, 0, 0]);
    b.limb([0, Y + 1.05, -0.6], [0, Y + 1.08, 0.45], 0.06, P.boneDark);
    for (const s of [1, -1]) {
      b.joint([s * 0.2, Y + 0.75, 0.35], [s * 0.25, Y + 0.38, 0.45], [s * 0.24, Y + 0.02, 0.4], 0.06, bo);
      b.joint([s * 0.2, Y + 0.75, -0.45], [s * 0.26, Y + 0.4, -0.7], [s * 0.24, Y + 0.02, -0.5], 0.06, bo);
    }
    b.add(box(0.34, 0.3, 0.5), bo, [0, Y + 1.15, 0.78], [0.2, 0, 0]);
    b.add(box(0.28, 0.1, 0.42), P.boneDark, [0, Y + 0.92, 0.85], [0.45, 0, 0]);
    b.add(cone(0.06, 0.25, 4), bo, [0.13, Y + 1.4, 0.65], [-0.4, 0, 0]);
    b.add(cone(0.06, 0.25, 4), bo, [-0.13, Y + 1.4, 0.65], [-0.4, 0, 0]);
    b.eyes(Y + 1.2, 1.03, 0.09, P.red, 0.045);
    b.limb([0, Y + 1.0, -0.6], [0, Y + 1.45, -0.95], 0.04, bo);
    b.add(tor(0.22, 0.05, 5, 10), b.team, [0, Y + 1.05, 0.5], [0.6, 0, 0]);
  },
  wraith(b) {
    const g = b.group([0, 0.55, 0]);
    b.stand(0.5);
    const robe = b.m(0x8fb9c2, { t: 0.88, e: 0x2a8fa0, ei: 0.3, r: 0.4 });
    b.add(cyl(0.28, 0.66, 1.5, 7, true), robe, [0, Y + 0.9, 0], null, null, g);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * T * 2;
      b.add(cone(0.14, 0.5 + (i % 3) * 0.12, 4), robe, [Math.cos(a) * 0.55, Y + 0.0, Math.sin(a) * 0.55], [T, 0, 0], null, g);
    }
    b.add(cone(0.36, 0.75, 7), robe, [0, Y + 1.95, -0.05], [-0.25, 0, 0], null, g);
    b.add(sph(0.22, 8, 6), 0x182028, [0, Y + 1.78, 0.1], null, null, g);
    b.eyes(Y + 1.82, 0.29, 0.08, P.cyan, 0.05, g);
    for (const s of [1, -1]) {
      b.joint([s * 0.3, Y + 1.5, 0], [s * 0.5, Y + 1.35, 0.35], [s * 0.38, Y + 1.25, 0.75], 0.06, robe, g);
      for (const k of [-1, 0, 1]) b.add(cone(0.025, 0.22, 4), P.boneDark, [s * 0.38 + k * 0.05, Y + 1.25, 0.88], [T / 2, 0, 0], null, g);
    }
    b.add(tor(0.3, 0.05, 5, 12), b.team, [0, Y + 1.5, 0], [-T / 2, 0, 0], null, g);
    b.g.userData.bob = g;
  },
  plague_bearer(b) {
    for (const s of [1, -1]) b.limb([s * 0.22, Y + 0.6, 0], [s * 0.25, Y + 0.02, 0.05], 0.1, P.leather);
    b.add(sph(0.6, 10, 8), P.plague, [0, Y + 1.0, 0], null, [1, 0.85, 0.95]);
    b.add(cyl(0.5, 0.66, 0.5, 8, true), b.m(P.cloth), [0, Y + 0.65, 0]);
    b.add(box(0.5, 0.55, 0.1), b.team, [0, Y + 0.9, 0.52], [0.1, 0, 0]);
    b.add(sph(0.23, 8, 6), P.leather, [0, Y + 1.65, 0.05]);
    b.add(cone(0.1, 0.45, 6), P.leather, [0, Y + 1.58, 0.4], [T / 2 + 0.3, 0, 0]);
    b.eyes(Y + 1.72, 0.24, 0.09, 0xd8ff7a, 0.055);
    b.add(cyl(0.42, 0.42, 0.04, 10), P.clothDark, [0, Y + 1.83, 0]);
    b.add(cyl(0.18, 0.22, 0.3, 8), P.clothDark, [0, Y + 1.98, 0]);
    b.joint([0.5, Y + 1.25, 0], [0.7, Y + 1.05, 0.2], [0.72, Y + 1.15, 0.45], 0.08, P.plague);
    b.limb([0.72, Y + 1.15, 0.45], [0.72, Y + 0.6, 0.5], 0.015, P.iron);
    b.add(sph(0.16, 8, 6), b.m(P.brass, { m: 0.4 }), [0.72, Y + 0.5, 0.5]);
    b.add(sph(0.22, 8, 6), b.m(0xb8ff6a, { t: 0.35, e: 0x7cff2a, ei: 0.6 }), [0.72, Y + 0.6, 0.5]);
    b.joint([-0.5, Y + 1.25, 0], [-0.65, Y + 0.9, 0.15], [-0.5, Y + 0.85, 0.45], 0.08, P.plague);
  },
  bone_colossus(b) {
    const bo = P.bone, bd = P.boneDark;
    for (const s of [1, -1]) b.joint([s * 0.32, Y + 1.0, 0], [s * 0.42, Y + 0.55, 0.15], [s * 0.45, Y + 0.05, 0], 0.12, bo);
    b.add(box(0.8, 0.25, 0.45), bd, [0, Y + 1.05, 0]);
    b.limb([0, Y + 1.05, -0.05], [0, Y + 2.2, -0.05], 0.09, bd);
    b.add(cyl(0.55, 0.32, 0.95, 7, true), b.m(bo), [0, Y + 1.7, 0]);
    b.add(sph(0.2, 8, 6), b.m(P.green, { e: P.green, ei: 1.2 }), [0, Y + 1.7, 0]);
    b.add(box(1.4, 0.18, 0.4), bo, [0, Y + 2.2, 0]);
    for (const s of [1, -1]) {
      b.add(sph(0.26, 8, 6), bo, [s * 0.75, Y + 2.3, 0]);
      b.add(cone(0.07, 0.35, 5), bd, [s * 0.75, Y + 2.6, -0.05], [0, 0, -s * 0.4]);
      b.joint([s * 0.75, Y + 2.15, 0.05], [s * 0.95, Y + 1.5, 0.25], [s * 0.88, Y + 0.85, 0.5], 0.12, bo);
      b.add(sph(0.22, 7, 5), bd, [s * 0.88, Y + 0.75, 0.52]);
    }
    b.add(sph(0.22, 8, 6), bo, [0, Y + 2.48, 0.2]);
    b.eyes(Y + 2.5, 0.39, 0.08, P.green, 0.05);
    b.add(cone(0.06, 0.3, 4), bd, [0.15, Y + 2.72, 0.15], [0, 0, -0.5]);
    b.add(cone(0.06, 0.3, 4), bd, [-0.15, Y + 2.72, 0.15], [0, 0, 0.5]);
    b.add(box(0.9, 0.5, 0.06), b.team, [0, Y + 0.85, 0.26]);
  },
  grave_totem(b) {
    b.add(box(1.1, 0.35, 1.1), P.stone, [0, Y + 0.17, 0], [0, 0.3, 0]);
    b.add(box(0.75, 0.25, 0.75), 0x878175, [0, Y + 0.45, 0], [0, 0.7, 0]);
    b.limb([0, Y + 0.5, 0], [0, Y + 2.9, 0], 0.08, P.wood);
    for (let i = 0; i < 3; i++) {
      b.add(sph(0.22, 8, 6), P.bone, [Math.sin(i * 2) * 0.05, Y + 1.05 + i * 0.45, 0.06]);
      b.eyes(Y + 1.08 + i * 0.45, 0.25, 0.07, P.green, 0.04);
    }
    b.add(box(1.4, 0.1, 0.1), P.wood, [0, Y + 2.55, 0], [0, 0, 0.08]);
    for (const s of [1, -1]) {
      b.limb([s * 0.6, Y + 2.55, 0], [s * 0.6, Y + 2.1, 0], 0.012, P.iron);
      b.add(sph(0.12, 7, 5), P.bone, [s * 0.6, Y + 2.0, 0]);
    }
    b.add(tor(0.3, 0.04, 5, 16), b.m(P.green, { e: P.green, ei: 1.4 }), [0, Y + 3.05, 0]);
    b.add(box(0.5, 0.7, 0.04), b.team, [0, Y + 2.15, 0.07]);
  },
  plague_cauldron(b) {
    for (let i = 0; i < 3; i++) {
      const a = i * 2.09;
      b.limb([Math.cos(a) * 0.5, Y + 0.55, Math.sin(a) * 0.5], [Math.cos(a) * 0.72, Y, Math.sin(a) * 0.72], 0.05, P.iron);
    }
    b.add(box(0.8, 0.12, 0.14), P.wood, [0, Y + 0.08, 0], [0, 0.5, 0]);
    b.add(box(0.8, 0.12, 0.14), P.wood, [0, Y + 0.08, 0], [0, -0.6, 0]);
    b.add(sph(0.2, 6, 4), b.m(P.amber, { e: P.amber, ei: 1.2 }), [0, Y + 0.18, 0]);
    b.add(hemi(0.75), b.m(P.iron, { m: 0.4, r: 0.5 }), [0, Y + 1.05, 0], [0, 0, 0], [1, 0.85, 1]);
    b.add(tor(0.72, 0.07, 6, 20), P.iron, [0, Y + 1.05, 0], [-T / 2, 0, 0]);
    b.add(cyl(0.68, 0.68, 0.03, 20), b.m(0x9cff4a, { e: 0x6cdc20, ei: 1 }), [0, Y + 1.0, 0]);
    for (let i = 0; i < 5; i++) b.add(sph(0.07 + (i % 2) * 0.05, 6, 4), b.m(0xc4ff8a, { e: 0x7cff2a, ei: 0.8 }), [Math.cos(i * 1.7) * 0.35, Y + 1.06, Math.sin(i * 1.7) * 0.35]);
    b.limb([0.3, Y + 0.95, 0.1], [0.55, Y + 1.85, -0.2], 0.035, P.wood);
    b.add(box(0.5, 0.3, 0.05), b.team, [0, Y + 0.72, 0.72], [-0.3, 0, 0]);
  },

  // ----------------------------------------------------------- Brass Foundry
  artificer(b) {
    for (const s of [1, -1]) {
      b.limb([s * 0.15, Y + 0.9, 0], [s * 0.18, Y + 0.08, 0.02], 0.08, P.navy);
      b.add(box(0.18, 0.14, 0.3), P.leather, [s * 0.18, Y + 0.07, 0.06]);
    }
    b.add(cyl(0.3, 0.48, 1.1, 8), P.leather, [0, Y + 1.1, 0]);
    b.add(tor(0.26, 0.08, 6, 12), b.team, [0, Y + 1.62, 0], [-T / 2, 0, 0]);
    b.add(sph(0.21, 8, 6), P.skin, [0, Y + 1.85, 0.03]);
    b.add(box(0.36, 0.08, 0.06), P.iron, [0, Y + 1.93, 0.18]);
    for (const s of [1, -1]) b.add(cyl(0.07, 0.07, 0.07, 8), b.m(0x9fe8ff, { e: 0x4ab8ff, ei: 0.6 }), [s * 0.09, Y + 1.93, 0.22], [T / 2, 0, 0]);
    b.add(cyl(0.32, 0.32, 0.03, 10), P.clothDark, [0, Y + 2.03, 0]);
    b.add(cyl(0.19, 0.2, 0.38, 10), P.clothDark, [0, Y + 2.22, 0]);
    b.add(cyl(0.2, 0.2, 0.06, 10), b.m(P.brass, { m: 0.6, r: 0.35 }), [0, Y + 2.1, 0]);
    const br = b.m(P.brass, { m: 0.6, r: 0.35 });
    b.add(cyl(0.26, 0.26, 0.8, 10), br, [0, Y + 1.3, -0.45]);
    b.add(cyl(0.07, 0.09, 0.7, 6), P.iron, [0.15, Y + 1.95, -0.5]);
    b.add(cyl(0.09, 0.07, 0.08, 6), P.iron, [0.15, Y + 2.32, -0.5]);
    b.limb([-0.25, Y + 1.0, -0.4], [-0.45, Y + 1.2, -0.1], 0.04, b.m(P.copper, { m: 0.5 }));
    b.joint([0.35, Y + 1.5, 0], [0.5, Y + 1.2, 0.2], [0.55, Y + 1.35, 0.45], 0.07, P.leather);
    b.limb([0.55, Y + 0.6, 0.5], [0.55, Y + 2.1, 0.5], 0.04, P.steel);
    b.add(box(0.32, 0.2, 0.1), b.m(P.steel, { m: 0.6 }), [0.55, Y + 2.15, 0.5]);
    b.joint([-0.35, Y + 1.5, 0], [-0.45, Y + 1.15, 0.1], [-0.4, Y + 1.0, 0.3], 0.07, P.leather);
  },
  rifleman(b) {
    for (const s of [1, -1]) b.limb([s * 0.13, Y + 0.85, 0], [s * 0.17, Y + 0.05, s * 0.08], 0.075, P.navy);
    b.add(cyl(0.24, 0.3, 0.75, 8), P.navy, [0, Y + 1.2, 0]);
    b.add(box(0.12, 0.8, 0.52), b.team, [0, Y + 1.25, 0], [0.7, 0, 0.55]);
    b.add(box(0.36, 0.4, 0.2), P.leather, [0, Y + 1.25, -0.3]);
    b.add(sph(0.18, 8, 6), P.skin, [0, Y + 1.72, 0.02]);
    b.add(hemi(0.26), b.m(P.brass, { m: 0.6, r: 0.35 }), [0, Y + 1.74, 0], [T, 0, 0], [1, 0.55, 1]);
    b.add(cyl(0.33, 0.33, 0.03, 10), b.m(P.brass, { m: 0.6, r: 0.35 }), [0, Y + 1.76, 0]);
    b.add(cone(0.03, 0.12, 5), b.m(P.brass, { m: 0.6 }), [0, Y + 1.96, 0]);
    b.limb([0.18, Y + 1.38, -0.25], [0.18, Y + 1.5, 1.05], 0.035, P.iron);
    b.add(box(0.07, 0.14, 0.45), P.wood, [0.18, Y + 1.35, -0.1]);
    b.joint([0.28, Y + 1.5, 0], [0.32, Y + 1.25, 0.12], [0.2, Y + 1.38, 0.1], 0.06, P.navy);
    b.joint([-0.28, Y + 1.5, 0], [-0.12, Y + 1.3, 0.35], [0.15, Y + 1.43, 0.6], 0.06, P.navy);
  },
  automaton(b) {
    const st = b.m(P.steel, { m: 0.5, r: 0.45 }), br = b.m(P.brass, { m: 0.6, r: 0.35 });
    for (const s of [1, -1]) {
      b.add(box(0.22, 0.75, 0.25), st, [s * 0.2, Y + 0.45, 0]);
      b.add(box(0.28, 0.12, 0.4), P.iron, [s * 0.2, Y + 0.06, 0.06]);
      b.add(box(0.2, 0.55, 0.22), st, [s * 0.62, Y + 1.15, 0.08]);
      b.add(sph(0.14, 6, 4), br, [s * 0.58, Y + 1.5, 0]);
      b.add(box(0.24, 0.2, 0.24), P.iron, [s * 0.62, Y + 0.78, 0.12]);
    }
    b.add(cyl(0.5, 0.4, 0.85, 8), br, [0, Y + 1.2, 0]);
    b.add(tor(0.46, 0.05, 5, 16), b.m(P.copper, { m: 0.5 }), [0, Y + 1.05, 0], [-T / 2, 0, 0]);
    b.add(box(0.42, 0.3, 0.06), b.team, [0, Y + 1.3, 0.43]);
    b.add(box(0.38, 0.32, 0.34), st, [0, Y + 1.8, 0.02]);
    b.add(cyl(0.08, 0.08, 0.06, 10), b.m(P.amber, { e: P.amber, ei: 1.6 }), [0, Y + 1.83, 0.2], [T / 2, 0, 0]);
    b.add(cyl(0.08, 0.1, 0.55, 6), P.iron, [0, Y + 1.85, -0.35]);
  },
  mortar(b) {
    const br = b.m(P.brass, { m: 0.6, r: 0.35 });
    b.add(cyl(0.75, 0.85, 0.16, 8), P.iron, [0, Y + 0.08, 0]);
    for (const s of [1, -1]) {
      b.add(box(0.12, 0.6, 0.4), P.wood, [s * 0.4, Y + 0.42, 0]);
      b.add(tor(0.3, 0.05, 5, 12), P.wood, [s * 0.55, Y + 0.32, -0.15], [0, T / 2, 0]);
    }
    const tube = b.group([0, Y + 0.7, 0]);
    tube.rotation.x = 0.75;
    b.add(cyl(0.27, 0.32, 1.25, 12), br, [0, 0.35, 0], null, null, tube);
    b.add(tor(0.28, 0.06, 6, 14), br, [0, 0.97, 0], [T / 2, 0, 0], null, tube);
    b.add(cyl(0.2, 0.2, 0.05, 10), 0x1a1a1a, [0, 0.98, 0], null, null, tube);
    b.add(tor(0.32, 0.04, 5, 14), b.team, [0, 0.1, 0], [T / 2, 0, 0], null, tube);
    for (let i = 0; i < 3; i++) b.add(sph(0.12, 6, 5), P.iron, [-0.55 + i * 0.12, Y + 0.12, -0.55 + (i % 2) * 0.1]);
    b.limb([0.6, Y + 0.1, -0.6], [0.6, Y + 1.7, -0.6], 0.025, P.wood);
    b.add(box(0.03, 0.3, 0.45), b.team, [0.6, Y + 1.55, -0.38]);
  },
  steam_knight(b) {
    const st = b.m(P.steel, { m: 0.5, r: 0.45 }), br = b.m(P.brass, { m: 0.6, r: 0.35 });
    for (const s of [1, -1]) {
      b.joint([s * 0.25, Y + 1.0, 0], [s * 0.32, Y + 0.55, 0.12], [s * 0.3, Y + 0.12, 0], 0.13, st);
      b.add(box(0.3, 0.18, 0.45), P.iron, [s * 0.3, Y + 0.09, 0.07]);
    }
    b.add(box(0.8, 0.75, 0.6), st, [0, Y + 1.45, 0], null, [1, 1, 1]);
    b.add(box(0.84, 0.12, 0.64), br, [0, Y + 1.1, 0]);
    b.add(box(0.4, 0.35, 0.05), b.team, [0, Y + 1.5, 0.31]);
    for (const s of [1, -1]) {
      b.add(hemi(0.3), b.team, [s * 0.52, Y + 1.72, 0], [T, 0, 0], [1, 0.8, 1]);
      b.add(cyl(0.11, 0.13, 0.85, 8), P.iron, [s * 0.22, Y + 2.05, -0.38]);
      b.add(sph(0.12, 6, 4), b.m(0xdddddd, { t: 0.7 }), [s * 0.22, Y + 2.55, -0.38]);
    }
    b.add(box(0.36, 0.38, 0.38), st, [0, Y + 2.05, 0.05]);
    b.add(box(0.28, 0.05, 0.05), b.m(P.amber, { e: P.amber, ei: 1.5 }), [0, Y + 2.08, 0.24]);
    b.add(cone(0.08, 0.2, 4), br, [0, Y + 2.32, 0.05]);
    b.joint([0.55, Y + 1.6, 0], [0.7, Y + 1.25, 0.2], [0.65, Y + 1.3, 0.45], 0.1, st);
    b.limb([0.65, Y + 0.6, 0.5], [0.65, Y + 2.3, 0.5], 0.045, P.wood);
    b.add(box(0.5, 0.3, 0.3), P.iron, [0.65, Y + 2.3, 0.5]);
    b.joint([-0.55, Y + 1.6, 0], [-0.68, Y + 1.2, 0.15], [-0.6, Y + 0.95, 0.35], 0.1, st);
  },
  gyrocopter(b) {
    b.stand(0.9);
    const g = b.group([0, 0.95, 0]);
    const br = b.m(P.brass, { m: 0.6, r: 0.35 });
    b.add(sph(0.42, 10, 8), br, [0, Y + 0.45, 0.05], null, [1, 0.85, 1.5], g);
    b.add(sph(0.16, 8, 6), P.skin, [0, Y + 0.85, 0.2], null, null, g);
    b.add(box(0.3, 0.06, 0.08), P.iron, [0, Y + 0.88, 0.33], null, null, g);
    b.limb([0, Y + 0.45, -0.4], [0, Y + 0.65, -1.1], 0.06, P.iron, g);
    b.add(box(0.04, 0.35, 0.25), b.team, [0, Y + 0.75, -1.1], null, null, g);
    for (const s of [1, -1]) b.limb([s * 0.3, Y + 0.0, 0.45], [s * 0.3, Y + 0.0, -0.45], 0.03, P.iron, g);
    b.limb([0, Y + 0.75, 0], [0, Y + 1.1, 0], 0.04, P.iron, g);
    const rotor = b.group([0, Y + 1.12, 0], g);
    b.add(box(2.1, 0.03, 0.14), P.wood, [0, 0, 0], null, null, rotor);
    b.add(box(0.14, 0.03, 2.1), P.wood, [0, 0, 0], null, null, rotor);
    b.add(box(0.35, 0.18, 0.18), b.team, [0, Y + 0.45, 0.5], null, null, g);
    b.spin.push({ obj: rotor, speed: 14 });
    b.g.userData.bob = g;
  },
  tesla_coil(b) {
    b.add(cyl(0.7, 0.85, 0.35, 8), P.iron, [0, Y + 0.17, 0]);
    b.add(cyl(0.18, 0.28, 2.0, 8), b.m(P.steel, { m: 0.5 }), [0, Y + 1.3, 0]);
    const cu = b.m(P.copper, { m: 0.6, r: 0.35 });
    for (let i = 0; i < 6; i++) b.add(tor(0.3 - i * 0.02, 0.06, 5, 14), cu, [0, Y + 0.6 + i * 0.25, 0], [-T / 2, 0, 0]);
    b.add(tor(0.42, 0.11, 8, 18), b.m(P.steel, { m: 0.7, r: 0.25 }), [0, Y + 2.35, 0], [-T / 2, 0, 0]);
    b.add(sph(0.24, 10, 8), b.m(0xb9f2ff, { e: P.cyan, ei: 1.8 }), [0, Y + 2.55, 0]);
    b.add(box(0.5, 0.18, 0.05), b.team, [0, Y + 0.25, 0.78]);
    for (const s of [1, -1]) b.add(box(0.05, 0.18, 0.5), b.team, [s * 0.78, Y + 0.25, 0]);
  },
  turret(b) {
    b.add(cyl(0.72, 0.85, 0.5, 6), P.iron, [0, Y + 0.25, 0]);
    b.add(cyl(0.5, 0.6, 0.18, 12), b.m(P.brass, { m: 0.6, r: 0.35 }), [0, Y + 0.6, 0]);
    const head = b.group([0, Y + 0.95, 0]);
    b.add(box(0.75, 0.5, 0.7), b.m(P.steel, { m: 0.5 }), [0, 0, 0], null, null, head);
    b.add(box(0.77, 0.15, 0.4), b.team, [0, 0.12, -0.1], null, null, head);
    for (const s of [1, -1]) {
      b.limb([s * 0.15, 0, 0.3], [s * 0.15, 0.04, 1.15], 0.07, P.iron, head);
      b.add(cyl(0.1, 0.1, 0.12, 8), P.iron, [s * 0.15, 0.04, 1.12], [T / 2, 0, 0], null, head);
    }
    b.add(box(0.2, 0.2, 0.2), b.m(P.amber, { e: P.amber, ei: 1.2 }), [0, 0.3, 0.15], null, null, head);
  },
  shield_pylon(b) {
    for (let i = 0; i < 3; i++) {
      const a = i * 2.09 + 0.5;
      b.limb([Math.cos(a) * 0.75, Y, Math.sin(a) * 0.75], [0, Y + 1.2, 0], 0.06, b.m(P.brass, { m: 0.6 }));
    }
    b.limb([0, Y, 0], [0, Y + 2.0, 0], 0.08, P.steel);
    b.add(G('oct', () => new THREE.OctahedronGeometry(0.32)), b.m(0xaef7ee, { e: 0x2ad8c4, ei: 1.3, t: 0.9 }), [0, Y + 2.45, 0], null, [1, 1.5, 1]);
    const ring = b.group([0, Y + 2.45, 0]);
    b.add(tor(0.6, 0.04, 5, 20), b.team, [0, 0, 0], [-T / 2 + 0.3, 0, 0], null, ring);
    b.add(tor(0.75, 0.03, 5, 20), b.m(P.brass, { m: 0.6 }), [0, 0, 0], [-T / 2 - 0.3, 0, 0], null, ring);
    b.spin.push({ obj: ring, speed: 1.5 });
    b.add(hemi(0.95), b.m(0x9ff3ff, { t: 0.12, e: 0x2ad8c4, ei: 0.4 }), [0, Y, 0], [T, 0, 0]).castShadow = false;
  },
  drone(b) {
    b.stand(0.7);
    const g = b.group([0, 0.75, 0]);
    const br = b.m(P.brass, { m: 0.6, r: 0.35 });
    b.add(sph(0.38, 10, 8), br, [0, Y + 0.4, 0], null, null, g);
    b.add(tor(0.38, 0.05, 5, 16), b.team, [0, Y + 0.4, 0], [-T / 2, 0, 0], null, g);
    b.add(cyl(0.12, 0.12, 0.08, 10), b.m(P.red, { e: P.red, ei: 1.5 }), [0, Y + 0.45, 0.36], [T / 2, 0, 0], null, g);
    for (const s of [1, -1]) {
      b.limb([s * 0.3, Y + 0.5, 0], [s * 0.75, Y + 0.6, 0], 0.03, P.iron, g);
      const r = b.group([s * 0.75, Y + 0.65, 0], g);
      b.add(box(0.7, 0.02, 0.08), P.iron, [0, 0, 0], null, null, r);
      b.spin.push({ obj: r, speed: 22 * s });
    }
    b.g.userData.bob = g;
  },
  signal_drone(b) {
    b.stand(0.9);
    const g = b.group([0, 0.95, 0]);
    const br = b.m(P.brass, { m: 0.6, r: 0.35 }), st = b.m(P.steel, { m: 0.5, r: 0.4 });
    b.add(box(0.62, 0.28, 0.72), br, [0, Y + 0.35, 0], null, null, g);
    b.add(box(0.66, 0.08, 0.5), b.team, [0, Y + 0.52, -0.05], null, null, g);
    b.add(cyl(0.1, 0.1, 0.1, 8), b.m(P.red, { e: P.red, ei: 1.6 }), [0, Y + 0.33, 0.38], [T / 2, 0, 0], null, g);
    // dish antenna
    b.limb([0, Y + 0.5, -0.15], [0, Y + 0.95, -0.25], 0.03, P.iron, g);
    b.add(hemi(0.3), st, [0, Y + 1.0, -0.28], [-T / 2 - 0.5, 0, 0], [1, 0.45, 1], g);
    b.add(sph(0.06, 6, 4), b.m(P.cyan, { e: P.cyan, ei: 1.8 }), [0, Y + 1.12, -0.12], null, null, g);
    for (const sx of [1, -1]) for (const sz of [1, -1]) {
      b.limb([sx * 0.3, Y + 0.4, sz * 0.3], [sx * 0.62, Y + 0.48, sz * 0.55], 0.025, P.iron, g);
      const r = b.group([sx * 0.62, Y + 0.52, sz * 0.55], g);
      b.add(box(0.5, 0.02, 0.07), P.iron, [0, 0, 0], null, null, r);
      b.spin.push({ obj: r, speed: 24 * sx * sz });
    }
    b.g.userData.bob = g;
  },
  conduit_acolyte(b) {
    const robe = 0x5a4a6e, trim = 0xd7c9a8;
    b.add(cyl(0.22, 0.55, 1.45, 8), robe, [0, Y + 0.73, 0]);
    b.add(cyl(0.5, 0.56, 0.08, 8), trim, [0, Y + 0.06, 0]);
    b.add(tor(0.24, 0.06, 6, 12), b.team, [0, Y + 1.2, 0], [-T / 2, 0, 0]);
    b.add(cone(0.3, 0.6, 8), 0x463a57, [0, Y + 1.78, -0.04], [-0.15, 0, 0]);
    b.add(sph(0.16, 8, 6), 0x2a2433, [0, Y + 1.62, 0.08]);
    b.eyes(Y + 1.64, 0.22, 0.06, P.cyan, 0.04);
    b.joint([0.3, Y + 1.38, 0], [0.48, Y + 1.12, 0.2], [0.45, Y + 1.3, 0.42], 0.07, robe);
    b.joint([-0.3, Y + 1.38, 0], [-0.42, Y + 1.05, 0.12], [-0.3, Y + 0.95, 0.3], 0.07, robe);
    b.limb([0.45, Y, 0.45], [0.45, Y + 2.3, 0.45], 0.035, P.wood);
    b.add(tor(0.13, 0.03, 5, 12), b.m(P.brass, { m: 0.6 }), [0.45, Y + 2.38, 0.45], [-T / 2, 0, 0]);
    const orb = b.group([0.45, Y + 2.62, 0.45]);
    b.add(sph(0.15, 10, 8), b.m(0xd6f6ff, { e: P.cyan, ei: 1.8 }), [0, 0, 0], null, null, orb);
    b.add(tor(0.26, 0.018, 4, 20), b.m(P.cyan, { e: P.cyan, ei: 1.2 }), [0, 0, 0], [-T / 2 + 0.4, 0, 0], null, orb);
    b.spin.push({ obj: orb, speed: 2.2 });
    // rune ring on the ground: a conduit reads as "spells come out of here"
    const runes = b.group([0, Y + 0.02, 0]);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * T * 2;
      b.add(box(0.16, 0.02, 0.06), b.m(P.cyan, { e: P.cyan, ei: 1 }), [Math.cos(a) * 0.82, 0, Math.sin(a) * 0.82], [0, -a, 0], null, runes);
    }
    b.spin.push({ obj: runes, speed: -0.6 });
  },

  // ------------------------------------------------------------- wall segments
  // Baseless: each spans local x in [-1.05, 1.05] so touching segments read as one wall.
  bone_wall(b) {
    b.add(box(2.12, 0.22, 0.95), 0x6f675c, [0, 0.11, 0]);
    b.add(box(2.12, 0.1, 0.18), b.m(b.team, { e: b.team, ei: 0.35 }), [0, 0.2, 0.47]);
    b.add(box(2.12, 0.1, 0.18), b.m(b.team, { e: b.team, ei: 0.35 }), [0, 0.2, -0.47]);
    const hs = [2.1, 2.5, 2.25, 2.6, 2.15];
    for (let i = 0; i < 5; i++) {
      const x = -0.84 + i * 0.42, h = hs[i];
      b.limb([x, 0.2, 0], [x + (i % 2 ? 0.04 : -0.04), h, 0], 0.1, i % 2 ? P.bone : P.boneDark);
      b.add(cone(0.1, 0.3, 5), P.bone, [x, h + 0.12, 0]);
    }
    for (const y of [0.85, 1.6]) b.add(box(2.1, 0.14, 0.16), P.boneDark, [0, y, 0.12], [0, 0, (y - 1.2) * 0.04]);
    for (const x of [-0.42, 0.42]) {
      b.add(sph(0.2, 8, 6), P.bone, [x, 1.25, 0.22]);
      b.eyes(1.28, 0.38, 0.07, P.green, 0.04);
    }
    b.add(box(0.5, 0.5, 0.04), b.team, [0, 0.62, 0.22]);
  },
  brass_barricade(b) {
    const st = b.m(P.steel, { m: 0.55, r: 0.45 }), br = b.m(P.brass, { m: 0.6, r: 0.35 });
    b.add(box(2.12, 0.2, 1.0), P.iron, [0, 0.1, 0]);
    b.add(box(2.12, 1.95, 0.22), st, [0, 1.15, 0.12]);
    b.add(box(2.12, 0.14, 0.3), br, [0, 2.15, 0.12]);
    b.add(box(2.12, 0.32, 0.05), b.m(b.team, { e: b.team, ei: 0.3 }), [0, 1.55, 0.25]);
    for (const x of [-0.7, 0, 0.7]) {
      b.add(box(0.06, 1.95, 0.06), br, [x, 1.15, 0.25]);
      b.limb([x, 0.2, -0.45], [x, 1.7, 0.02], 0.05, P.iron);
      for (const y of [0.55, 1.0, 1.95]) b.add(sph(0.045, 5, 4), br, [x + 0.12, y, 0.25]);
    }
    b.add(box(0.3, 0.08, 0.05), b.m(P.amber, { e: P.amber, ei: 1.4 }), [0.35, 1.9, 0.26]);
  },

  // ------------------------------------------------------------ Thornwild Pact
  druid(b) {
    const moss = 0x5d7a3a, bark = 0x6e4f33, leaf = b.m(0x6fa83a, { r: 0.9 });
    b.add(cyl(0.28, 0.66, 1.5, 8), moss, [0, Y + 0.75, 0]);
    for (let i = 0; i < 9; i++) { const a = (i / 9) * T * 2; b.add(cone(0.16, 0.42, 4), leaf, [Math.cos(a) * 0.38, Y + 1.5, Math.sin(a) * 0.38], [Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9]); }
    b.add(tor(0.27, 0.07, 6, 12), b.team, [0, Y + 1.2, 0], [-T / 2, 0, 0]);
    b.add(cone(0.34, 0.7, 8), 0x4a6430, [0, Y + 2.0, -0.04], [-0.15, 0, 0]);
    b.add(sph(0.18, 8, 6), 0x2a2a22, [0, Y + 1.84, 0.12]);
    b.eyes(Y + 1.87, 0.27, 0.07, P.green, 0.04);
    for (const s of [1, -1]) { // antlers
      b.limb([s * 0.15, Y + 2.1, 0], [s * 0.45, Y + 2.65, -0.05], 0.035, bark);
      b.limb([s * 0.33, Y + 2.42, -0.03], [s * 0.62, Y + 2.5, 0.1], 0.025, bark);
      b.limb([s * 0.4, Y + 2.55, -0.04], [s * 0.42, Y + 2.9, -0.15], 0.025, bark);
    }
    b.joint([0.32, Y + 1.45, 0], [0.5, Y + 1.15, 0.22], [0.52, Y + 1.32, 0.45], 0.07, moss);
    b.joint([-0.32, Y + 1.45, 0], [-0.45, Y + 1.1, 0.12], [-0.32, Y + 1.0, 0.32], 0.07, moss);
    b.limb([0.52, Y, 0.47], [0.56, Y + 2.6, 0.45], 0.05, bark);
    b.limb([0.56, Y + 2.4, 0.45], [0.75, Y + 2.85, 0.4], 0.03, bark);
    b.limb([0.56, Y + 2.45, 0.45], [0.38, Y + 2.85, 0.5], 0.03, bark);
    b.add(sph(0.14, 8, 6), b.m(0xd4ff9a, { e: P.green, ei: 1.4 }), [0.56, Y + 2.78, 0.45]);
    for (let i = 0; i < 4; i++) b.add(cone(0.08, 0.2, 4), leaf, [0.56 + Math.cos(i * 1.6) * 0.18, Y + 2.62, 0.45 + Math.sin(i * 1.6) * 0.18], [Math.sin(i * 1.6) * 1.2, 0, -Math.cos(i * 1.6) * 1.2]);
  },
  wolf(b) {
    const fur = 0x7c7d80, dk = 0x55565a;
    for (const s of [1, -1]) {
      b.joint([s * 0.2, Y + 0.72, 0.42], [s * 0.22, Y + 0.38, 0.5], [s * 0.2, Y + 0.03, 0.45], 0.07, fur);
      b.joint([s * 0.2, Y + 0.72, -0.4], [s * 0.24, Y + 0.4, -0.62], [s * 0.2, Y + 0.03, -0.45], 0.075, dk);
    }
    b.add(sph(0.4, 9, 7), fur, [0, Y + 0.85, 0], null, [0.78, 0.72, 1.45]);
    b.add(sph(0.3, 8, 6), dk, [0, Y + 1.0, 0.38], null, [1, 1, 1]); // ruff
    b.add(box(0.32, 0.3, 0.38), fur, [0, Y + 1.12, 0.72], [0.15, 0, 0]);
    b.add(box(0.18, 0.15, 0.32), dk, [0, Y + 1.03, 0.98], [0.2, 0, 0]);
    b.add(box(0.14, 0.05, 0.22), 0xeae4d6, [0, Y + 0.94, 0.98], [0.3, 0, 0]);
    for (const s of [1, -1]) b.add(cone(0.07, 0.22, 4), dk, [s * 0.11, Y + 1.36, 0.66], [-0.3, 0, s * 0.2]);
    b.eyes(Y + 1.18, 0.9, 0.08, 0xffd23a, 0.035);
    b.limb([0, Y + 0.95, -0.55], [0, Y + 1.25, -1.0], 0.08, fur, b.g, 0.03);
    b.add(tor(0.2, 0.05, 5, 10), b.team, [0, Y + 1.0, 0.55], [0.5, 0, 0]);
  },
  stag(b) {
    const hide = 0x9a6a40, dk = 0x6a4428, ant = 0xe2d2b0;
    for (const s of [1, -1]) {
      b.limb([s * 0.18, Y + 1.0, 0.45], [s * 0.2, Y + 0.02, 0.5], 0.055, hide);
      b.limb([s * 0.18, Y + 1.0, -0.45], [s * 0.2, Y + 0.02, -0.5], 0.06, hide);
    }
    b.add(sph(0.46, 10, 8), hide, [0, Y + 1.12, 0], null, [0.78, 0.8, 1.5]);
    b.add(sph(0.36, 8, 6), 0xd8c4a0, [0, Y + 1.0, -0.42], null, [0.8, 0.75, 0.7]); // pale rump
    b.add(box(0.8, 0.16, 0.56), b.m(b.team, { e: b.team, ei: 0.2 }), [0, Y + 1.42, 0.02]); // draped cloth
    b.add(box(0.76, 0.06, 0.52), b.m(P.brass, { m: 0.5 }), [0, Y + 1.17, 0.02]);
    b.limb([0, Y + 1.3, 0.5], [0, Y + 1.95, 0.75], 0.17, hide, b.g, 0.13);
    b.add(box(0.26, 0.26, 0.48), hide, [0, Y + 2.0, 0.9], [0.35, 0, 0]);
    b.add(box(0.16, 0.14, 0.14), dk, [0, Y + 1.9, 1.12]);
    b.eyes(Y + 2.05, 1.02, 0.12, 0x1a1a1a, 0.035);
    b.add(cone(0.05, 0.12, 4), 0xf4efe4, [0, Y + 0.6, -0.68], [-T / 2, 0, 0]);
    for (const s of [1, -1]) {
      b.add(cone(0.06, 0.2, 4), hide, [s * 0.15, Y + 2.15, 0.78], [0, 0, -s * 1.1]);
      b.limb([s * 0.08, Y + 2.15, 0.85], [s * 0.35, Y + 2.75, 0.7], 0.035, ant);
      b.limb([s * 0.35, Y + 2.75, 0.7], [s * 0.55, Y + 3.2, 0.5], 0.028, ant);
      b.limb([s * 0.26, Y + 2.55, 0.75], [s * 0.42, Y + 2.7, 1.0], 0.022, ant);
      b.limb([s * 0.4, Y + 2.88, 0.65], [s * 0.7, Y + 3.0, 0.75], 0.022, ant);
      b.limb([s * 0.48, Y + 3.05, 0.55], [s * 0.4, Y + 3.4, 0.4], 0.02, ant);
    }
  },
  treant(b) {
    const bark = 0x6b4b30, bark2 = 0x584027, leaf = b.m(0x5c9a34, { r: 0.9 }), leaf2 = b.m(0x7cb848, { r: 0.9 });
    for (let i = 0; i < 5; i++) { const a = (i / 5) * T * 2 + 0.3; b.limb([Math.cos(a) * 0.2, Y + 0.5, Math.sin(a) * 0.2], [Math.cos(a) * 0.75, Y + 0.02, Math.sin(a) * 0.75], 0.09, bark2, b.g, 0.04); }
    b.add(cyl(0.38, 0.55, 1.9, 7), bark, [0, Y + 1.0, 0], [0, 0, 0.04]);
    b.add(box(0.5, 0.06, 0.3), b.m(b.team, { e: b.team, ei: 0.2 }), [0, Y + 1.0, 0.36], [0.1, 0, 0.3]);
    b.eyes(Y + 1.65, 0.38, 0.13, 0xd8ff6a, 0.06);
    b.add(box(0.36, 0.06, 0.06), 0x2a1a10, [0, Y + 1.38, 0.4]);
    for (const s of [1, -1]) {
      b.joint([s * 0.3, Y + 1.75, 0], [s * 0.85, Y + 1.5, 0.25], [s * 0.85, Y + 0.85, 0.5], 0.12, bark);
      for (const k of [-1, 0, 1]) b.limb([s * 0.85, Y + 0.85, 0.5], [s * (0.85 + k * 0.1), Y + 0.55, 0.62], 0.04, bark2);
      b.add(G('ico1', () => new THREE.IcosahedronGeometry(0.32, 0)), leaf2, [s * 0.75, Y + 1.7, 0.1]);
    }
    const canopy = [[0, 2.45, 0, 0.75], [0.5, 2.2, -0.1, 0.5], [-0.5, 2.25, 0.05, 0.52], [0.1, 2.75, -0.2, 0.5], [-0.1, 2.15, 0.4, 0.4]];
    canopy.forEach(([x, y, z, r], i) => b.add(G('ico' + r, () => new THREE.IcosahedronGeometry(r, 0)), i % 2 ? leaf2 : leaf, [x, Y + y, z], [i, i * 2, 0]));
  },
  sporeling(b) {
    const stalk = 0xe8dcc0, cap = 0x9c5a7a;
    for (const s of [1, -1]) b.limb([s * 0.2, Y + 0.45, 0], [s * 0.3, Y + 0.02, 0.1], 0.09, stalk);
    b.add(cyl(0.3, 0.42, 0.85, 9), stalk, [0, Y + 0.65, 0]);
    b.eyes(Y + 0.9, 0.35, 0.11, 0x2a1a20, 0.05);
    b.add(hemi(0.78), b.m(cap, { r: 0.7 }), [0, Y + 1.02, 0], null, [1, 0.75, 1]);
    b.add(cyl(0.74, 0.74, 0.05, 14), 0xd8c8b0, [0, Y + 1.03, 0]);
    for (let i = 0; i < 7; i++) { const a = i * 2.3; b.add(sph(0.09 + (i % 2) * 0.04, 6, 4), b.m(b.team, { e: b.team, ei: 0.25 }), [Math.cos(a) * 0.45, Y + 1.38 - (i % 3) * 0.05, Math.sin(a) * 0.45], null, [1, 0.5, 1]); }
    for (const s of [1, -1]) b.joint([s * 0.3, Y + 0.8, 0], [s * 0.5, Y + 0.6, 0.15], [s * 0.48, Y + 0.45, 0.3], 0.06, stalk);
    const spores = b.group([0, Y + 1.5, 0]);
    for (let i = 0; i < 5; i++) b.add(sph(0.06, 5, 4), b.m(0xd8f0a0, { e: 0x9fcf4a, ei: 0.8 }), [Math.cos(i * 1.25) * 0.5, 0.25 + (i % 2) * 0.2, Math.sin(i * 1.25) * 0.5], null, null, spores);
    b.spin.push({ obj: spores, speed: 1.2 });
  },
  dryad(b) {
    const bark = 0xb08a5a, leaf = b.m(0x6fae3a, { r: 0.85 }), vine = 0x4f7a2a;
    b.add(cyl(0.16, 0.5, 1.1, 8), 0x8a6a3e, [0, Y + 0.55, 0]);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * T * 2; b.add(cone(0.15, 0.5, 4), leaf, [Math.cos(a) * 0.4, Y + 0.5, Math.sin(a) * 0.4], [T + Math.sin(a) * 0.3, 0, Math.cos(a) * 0.3]); }
    b.add(cyl(0.2, 0.16, 0.65, 8), bark, [0, Y + 1.35, 0]);
    b.add(tor(0.18, 0.05, 6, 12), b.team, [0, Y + 1.25, 0], [-T / 2, 0, 0]);
    b.add(sph(0.17, 8, 6), bark, [0, Y + 1.85, 0.03]);
    b.eyes(Y + 1.87, 0.17, 0.06, P.green, 0.03);
    for (let i = 0; i < 7; i++) { const a = (i / 7) * T * 2; b.add(cone(0.07, 0.4, 4), leaf, [Math.cos(a) * 0.15, Y + 2.05, Math.sin(a) * 0.15 - 0.05], [Math.sin(a) * 0.7 - 0.3, 0, -Math.cos(a) * 0.7]); }
    // vine bow drawn
    b.joint([-0.22, Y + 1.6, 0], [-0.4, Y + 1.5, 0.3], [-0.35, Y + 1.55, 0.6], 0.05, bark);
    b.joint([0.22, Y + 1.6, 0], [0.25, Y + 1.5, 0.2], [0.05, Y + 1.55, 0.25], 0.05, bark);
    b.add(arc(0.55, 0.035, T), vine, [-0.35, Y + 1.55, 0.6], [0, T / 2, T / 2]);
    b.limb([-0.35, Y + 2.1, 0.6], [-0.35, Y + 1.0, 0.6], 0.008, 0xe8e0c8);
    for (let i = 0; i < 3; i++) b.add(cone(0.06, 0.15, 4), leaf, [-0.35, Y + 1.25 + i * 0.3, 0.68], [T / 2, 0, 0]);
  },
  hawk(b) {
    b.stand(1.1);
    const g = b.group([0, 1.15, 0]);
    const fe = 0x7a5534, lt = 0xe8dcc4, wing = b.m(0x6a4a2e, { r: 0.85 });
    b.add(sph(0.3, 9, 7), fe, [0, Y + 0.4, 0], null, [0.85, 0.8, 1.6], g);
    b.add(sph(0.22, 8, 6), lt, [0, Y + 0.32, 0.25], null, [1, 0.9, 1.2], g);
    b.add(sph(0.2, 8, 6), lt, [0, Y + 0.62, 0.48], null, null, g);
    b.add(cone(0.07, 0.2, 4), 0xe0a020, [0, Y + 0.58, 0.72], [T / 2 + 0.4, 0, 0], null, g);
    b.eyes(Y + 0.68, 0.62, 0.1, 0x1a1a1a, 0.035, g);
    for (const s of [1, -1]) {
      const w = b.group([s * 0.18, Y + 0.48, 0.05], g);
      w.rotation.z = s * -0.35;
      b.add(box(1.0, 0.05, 0.5), wing, [s * 0.5, 0, 0], [0, s * 0.15, 0], null, w);
      b.add(box(0.6, 0.04, 0.38), fe, [s * 1.15, 0.02, -0.08], [0, s * 0.35, s * 0.1], null, w);
      b.add(box(0.5, 0.06, 0.12), b.team, [s * 0.45, 0.03, 0.2], null, null, w);
    }
    b.add(box(0.45, 0.04, 0.5), wing, [0, Y + 0.42, -0.55], [0.15, 0, 0], null, g);
    b.g.userData.bob = g;
  },
  grove_heart(b) {
    const bark = 0x6b4b30, leaf = b.m(0x5c9a34, { r: 0.9 }), leaf2 = b.m(0x8cc850, { r: 0.9 });
    for (let i = 0; i < 6; i++) { const a = (i / 6) * T * 2; b.add(G('dod0.17', () => new THREE.DodecahedronGeometry(0.17, 0)), 0xa49e92, [Math.cos(a) * 0.78, Y + 0.08, Math.sin(a) * 0.78], [i, i, 0]); }
    for (let i = 0; i < 4; i++) { const a = (i / 4) * T * 2 + 0.4; b.limb([0, Y + 0.6, 0], [Math.cos(a) * 0.55, Y + 0.02, Math.sin(a) * 0.55], 0.08, bark, b.g, 0.04); }
    b.limb([0, Y + 0.3, 0], [0.08, Y + 1.9, -0.05], 0.12, bark, b.g, 0.2);
    b.limb([0.05, Y + 1.4, 0], [0.5, Y + 2.1, 0.1], 0.06, bark);
    b.limb([0.05, Y + 1.6, 0], [-0.45, Y + 2.25, -0.1], 0.06, bark);
    [[0, 2.3, 0, 0.5], [0.45, 2.15, 0.1, 0.36], [-0.42, 2.3, -0.1, 0.36]].forEach(([x, y, z, r], i) => b.add(G('ico' + r, () => new THREE.IcosahedronGeometry(r, 0)), i ? leaf2 : leaf, [x, Y + y, z]));
    b.add(G('oct', () => new THREE.OctahedronGeometry(0.32)), b.m(0xb8ff5a, { e: 0x5fdc10, ei: 1.5 }), [0, Y + 0.95, 0.16], null, [1.15, 1.6, 1.15]);
    b.add(tor(0.42, 0.05, 5, 14), b.team, [0, Y + 0.95, 0.12], [0, 0, 0]);
    const motes = b.group([0, Y + 1.2, 0]);
    for (let i = 0; i < 4; i++) b.add(cone(0.08, 0.2, 4), leaf2, [Math.cos(i * 1.57) * 0.75, (i % 2) * 0.4, Math.sin(i * 1.57) * 0.75], [1, i, 0], null, motes);
    b.spin.push({ obj: motes, speed: 0.9 });
  },
  briar_trap(b) {
    const vine = 0x5a4a28, thorn = 0x8a7a50;
    for (let i = 0; i < 3; i++) b.add(tor(0.55 + i * 0.12, 0.07, 5, 16), i % 2 ? vine : 0x4a5a22, [0, Y + 0.12 + i * 0.05, 0], [-T / 2 + (i - 1) * 0.15, 0, i * 0.7]);
    for (let i = 0; i < 14; i++) { const a = (i / 14) * T * 2; b.add(cone(0.05, 0.32, 4), thorn, [Math.cos(a) * 0.68, Y + 0.3, Math.sin(a) * 0.68], [Math.sin(a) * -0.6, 0, Math.cos(a) * 0.6]); }
    for (const s of [1, -1]) { // jaws of curved thorns
      for (let i = 0; i < 4; i++) { const x = (i - 1.5) * 0.25; b.add(cone(0.07, 0.75, 4), vine, [x, Y + 0.35, s * 0.25], [-s * 0.75, 0, 0]); }
    }
    b.add(G('oct', () => new THREE.OctahedronGeometry(0.32)), b.m(b.team, { e: b.team, ei: 0.4 }), [0, Y + 0.12, 0], null, [0.6, 0.35, 0.6]);
    for (let i = 0; i < 3; i++) b.add(cone(0.12, 0.25, 4), b.m(0x6fae3a), [Math.cos(i * 2.1) * 0.85, Y + 0.12, Math.sin(i * 2.1) * 0.85], [T / 2, i, 0]);
  },
  // ------------------------------------------------------------ Stormglass Conclave
  stormcaller(b) {
    const robe = 0x34465e, trim = 0xc9d6e2, glass = b.m(0xbfeeff, { t: 0.8, e: 0x3ab8ff, ei: 0.9, r: 0.15 });
    b.add(cyl(0.26, 0.64, 1.55, 8), robe, [0, Y + 0.78, 0]);
    b.add(cyl(0.6, 0.66, 0.08, 8), trim, [0, Y + 0.05, 0]);
    b.add(tor(0.27, 0.06, 6, 12), b.team, [0, Y + 1.25, 0], [-T / 2, 0, 0]);
    b.add(cyl(0.42, 0.3, 0.45, 8, true), b.m(robe, { r: 0.7 }), [0, Y + 1.72, -0.05]); // high collar
    b.add(sph(0.19, 8, 6), P.skin, [0, Y + 1.8, 0.05]);
    b.add(cyl(0.2, 0.18, 0.1, 8), trim, [0, Y + 1.98, 0.02]);
    for (let i = 0; i < 5; i++) b.add(cone(0.05, 0.28, 4), glass, [Math.cos(i * 0.6 + 1.3) * 0.2, Y + 2.1, Math.sin(i * 0.6 + 1.3) * 0.2 - 0.1], [-0.2, 0, (i - 2) * 0.3]);
    const cloud = b.group([0, Y + 2.75, 0]);
    for (let i = 0; i < 5; i++) b.add(sph(0.2 + (i % 2) * 0.06, 7, 5), b.m(0x6a7484, { r: 1 }), [Math.cos(i * 1.26) * 0.28, (i % 2) * 0.06, Math.sin(i * 1.26) * 0.2], null, [1, 0.7, 1], cloud);
    b.add(cone(0.04, 0.35, 3), b.m(0xfff2a0, { e: 0xffd23a, ei: 1.5 }), [0.12, -0.3, 0.05], [0, 0, 0.4], null, cloud);
    b.spin.push({ obj: cloud, speed: 0.8 });
    b.joint([0.32, Y + 1.45, 0], [0.5, Y + 1.2, 0.2], [0.52, Y + 1.4, 0.45], 0.07, robe);
    b.joint([-0.32, Y + 1.45, 0], [-0.55, Y + 1.5, 0.2], [-0.6, Y + 1.85, 0.3], 0.07, robe);
    b.limb([0.52, Y, 0.47], [0.52, Y + 2.4, 0.47], 0.04, P.steel);
    const orb = b.group([0.52, Y + 2.6, 0.47]);
    b.add(G('oct', () => new THREE.OctahedronGeometry(0.32)), glass, [0, 0, 0], null, [0.6, 1, 0.6], orb);
    b.add(tor(0.28, 0.02, 4, 18), b.m(P.cyan, { e: P.cyan, ei: 1.4 }), [0, 0, 0], [-T / 2 + 0.5, 0, 0], null, orb);
    b.spin.push({ obj: orb, speed: 2.5 });
  },
  glass_golem(b) {
    const glass = b.m(0x3a94cc, { t: 0.9, e: 0x10507a, ei: 0.5, r: 0.12 }), glass2 = b.m(0x78c4ea, { t: 0.9, e: 0x1f6a9a, ei: 0.4, r: 0.1 });
    const stone = 0x55606c, core = b.m(0xeaffff, { e: P.cyan, ei: 2 });
    const oct = G('oct', () => new THREE.OctahedronGeometry(0.32)), ico = G('icoG', () => new THREE.IcosahedronGeometry(0.4, 0));
    for (const s of [1, -1]) {
      b.add(box(0.3, 0.7, 0.32), stone, [s * 0.28, Y + 0.38, 0]);
      b.add(oct, glass2, [s * 0.28, Y + 0.85, 0], null, [0.7, 0.9, 0.7]);
    }
    b.add(ico, glass, [0, Y + 1.55, 0], null, [1.45, 1.35, 1.05]);
    b.add(sph(0.18, 8, 6), core, [0, Y + 1.55, 0.15]);
    b.add(oct, glass2, [0, Y + 2.25, 0.1], null, [0.75, 0.85, 0.7]);
    b.eyes(Y + 2.28, 0.32, 0.1, P.cyan, 0.04);
    for (const s of [1, -1]) {
      b.add(oct, glass2, [s * 0.72, Y + 2.05, 0], [0, 0, s * 0.4], [0.9, 1.3, 0.9]);
      b.add(box(0.32, 0.75, 0.32), glass, [s * 0.82, Y + 1.4, 0.1], [0.15, 0, s * 0.1]);
      b.add(box(0.42, 0.4, 0.42), stone, [s * 0.85, Y + 0.85, 0.2]);
    }
    b.add(box(0.5, 0.12, 0.05), b.team, [0, Y + 1.1, 0.42]);
    b.add(tor(0.32, 0.06, 5, 12), b.team, [0, Y + 0.9, 0], [-T / 2, 0, 0]);
  },
  tide_adept(b) {
    const robe = 0x2f7f86, robe2 = 0x226066, water = b.m(0x7fd8ff, { t: 0.75, e: 0x1f86e0, ei: 0.5, r: 0.1 });
    b.add(cyl(0.24, 0.56, 1.45, 8), robe, [0, Y + 0.73, 0]);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * T * 2; b.add(cone(0.14, 0.3, 4), robe2, [Math.cos(a) * 0.48, Y + 0.12, Math.sin(a) * 0.48], [T, a, 0]); }
    b.add(tor(0.24, 0.06, 6, 12), b.team, [0, Y + 1.2, 0], [-T / 2, 0, 0]);
    b.add(sph(0.17, 8, 6), P.skin, [0, Y + 1.66, 0.05]);
    // wave-crest hood
    b.add(cone(0.3, 0.55, 8), robe2, [0, Y + 1.85, -0.08], [-0.6, 0, 0]);
    b.add(tor(0.22, 0.06, 5, 10, ), robe, [0, Y + 2.0, -0.2], [0.3, 0, 0]);
    b.joint([0.28, Y + 1.38, 0], [0.45, Y + 1.25, 0.25], [0.3, Y + 1.35, 0.5], 0.06, robe);
    b.joint([-0.28, Y + 1.38, 0], [-0.45, Y + 1.25, 0.25], [-0.3, Y + 1.35, 0.5], 0.06, robe);
    b.add(sph(0.2, 10, 8), water, [0, Y + 1.38, 0.6]);
    const ring = b.group([0, Y + 1.38, 0.6]);
    for (let i = 0; i < 4; i++) b.add(sph(0.07, 6, 4), water, [Math.cos(i * 1.57) * 0.36, Math.sin(i * 2) * 0.06, Math.sin(i * 1.57) * 0.36], null, null, ring);
    b.add(tor(0.36, 0.015, 4, 20), water, [0, 0, 0], [-T / 2, 0, 0], null, ring);
    b.spin.push({ obj: ring, speed: 2 });
  },
  gale_sprite(b) {
    b.stand(0.8);
    const g = b.group([0, 0.85, 0]);
    const air = b.m(0x5cbcb2, { t: 0.9, e: 0x1a6a62, ei: 0.4, r: 0.3 }), air2 = b.m(0x2f9a90, { t: 0.9, e: 0x1a6a62, ei: 0.5 });
    b.add(cone(0.3, 1.0, 8), air, [0, Y + 0.55, 0], [T, 0, 0], null, g);
    b.add(sph(0.26, 9, 7), air, [0, Y + 1.15, 0.03], null, null, g);
    b.eyes(Y + 1.18, 0.25, 0.09, 0x1d5a66, 0.045, g);
    const swirl = b.group([0, Y + 0.7, 0], g);
    for (let i = 0; i < 3; i++) b.add(arc(0.42 + i * 0.12, 0.035, T * 1.3), air2, [0, i * 0.22 - 0.2, 0], [-T / 2 + (i - 1) * 0.3, 0, i * 2], null, swirl);
    b.spin.push({ obj: swirl, speed: 4 });
    for (const s of [1, -1]) b.add(cone(0.08, 0.45, 4), air, [s * 0.32, Y + 1.0, 0], [0, 0, -s * 1.1], null, g);
    b.add(tor(0.16, 0.04, 5, 10), b.team, [0, Y + 0.85, 0], [-T / 2, 0, 0], null, g);
    b.g.userData.bob = g;
  },
  harpooner(b) {
    const coat = 0x3c5a6e, oil = 0xd8b440;
    for (const s of [1, -1]) { b.limb([s * 0.15, Y + 0.85, 0], [s * 0.2, Y + 0.05, s * 0.06], 0.08, 0x3a3a40); b.add(box(0.2, 0.18, 0.32), P.leather, [s * 0.2, Y + 0.09, 0.05]); }
    b.add(cyl(0.3, 0.38, 0.9, 8), b.m(oil, { r: 0.5 }), [0, Y + 1.2, 0]);
    b.add(box(0.5, 0.25, 0.08), b.team, [0, Y + 1.25, 0.32]);
    b.add(tor(0.28, 0.09, 6, 12), 0xb8a070, [0, Y + 1.05, -0.32], [0, 0, 0]); // rope coil
    b.add(sph(0.18, 8, 6), P.skin, [0, Y + 1.8, 0.03]);
    b.add(cyl(0.48, 0.48, 0.04, 10), oil, [0, Y + 1.95, -0.05], [-0.15, 0, 0]);
    b.add(cyl(0.18, 0.21, 0.22, 8), oil, [0, Y + 2.06, -0.04]);
    b.joint([0.3, Y + 1.55, 0], [0.38, Y + 1.3, 0.25], [0.18, Y + 1.5, 0.4], 0.07, coat);
    b.joint([-0.3, Y + 1.55, 0], [-0.3, Y + 1.5, 0.35], [-0.1, Y + 1.65, 0.55], 0.07, coat);
    const h = b.group([0.05, Y + 1.58, 0.3]);
    h.rotation.x = -0.25;
    b.limb([0, 0, -0.9], [0, 0, 1.3], 0.04, P.wood, h);
    b.add(cone(0.1, 0.4, 4), b.m(P.steel, { m: 0.6, r: 0.35 }), [0, 0, 1.5], [T / 2, 0, 0], null, h);
    for (const s of [1, -1]) b.add(cone(0.035, 0.2, 4), P.steel, [s * 0.08, 0, 1.33], [-T / 2, 0, s * 0.6], null, h);
    b.limb([0, 0, -0.9], [0.2, -0.5, -0.4], 0.012, 0xb8a070, h);
  },
  wave_knight(b) {
    const st = b.m(0x5f8f9a, { m: 0.5, r: 0.4 }), shell = b.m(0xe8d8c4, { r: 0.6 }), dk = 0x2f4f5a;
    for (const s of [1, -1]) { b.joint([s * 0.22, Y + 0.95, 0], [s * 0.28, Y + 0.5, 0.1], [s * 0.26, Y + 0.08, 0], 0.11, st); b.add(box(0.26, 0.16, 0.4), dk, [s * 0.26, Y + 0.08, 0.06]); }
    b.add(cyl(0.36, 0.3, 0.9, 8), st, [0, Y + 1.4, 0]);
    b.add(box(0.36, 0.3, 0.06), b.team, [0, Y + 1.45, 0.33]);
    for (const s of [1, -1]) { // scallop-shell pauldrons
      const pd = b.add(hemi(0.3), shell, [s * 0.45, Y + 1.78, 0], [T, 0, s * 0.3], [1, 0.6, 1]);
      for (let i = -1; i <= 1; i++) b.add(box(0.03, 0.05, 0.32), 0xb8a890, [s * 0.45 + i * 0.12, Y + 1.88, 0], [0, 0, i * 0.4], null);
      void pd;
    }
    b.add(sph(0.22, 8, 6), st, [0, Y + 2.05, 0.02]);
    b.add(box(0.28, 0.05, 0.05), 0x1a2a30, [0, Y + 2.05, 0.2]);
    b.add(cone(0.06, 0.35, 4), shell, [0, Y + 2.35, -0.05], [-0.3, 0, 0]);
    for (const s of [1, -1]) b.add(cone(0.05, 0.25, 4), shell, [s * 0.15, Y + 2.25, -0.08], [-0.3, 0, -s * 0.5]);
    b.joint([0.45, Y + 1.65, 0], [0.62, Y + 1.3, 0.15], [0.58, Y + 1.35, 0.42], 0.09, st);
    b.limb([0.58, Y + 0.3, 0.45], [0.58, Y + 2.6, 0.45], 0.035, P.steel);
    for (const x of [-0.13, 0, 0.13]) b.add(cone(0.035, 0.3, 4), b.m(P.steel, { m: 0.6 }), [0.58 + x, Y + 2.72 - Math.abs(x) * 0.6, 0.45]);
    b.add(box(0.3, 0.05, 0.05), P.steel, [0.58, Y + 2.55, 0.45]);
    b.joint([-0.45, Y + 1.65, 0], [-0.6, Y + 1.3, 0.15], [-0.5, Y + 1.2, 0.35], 0.09, st);
    b.add(cyl(0.42, 0.42, 0.07, 12), st, [-0.55, Y + 1.25, 0.45], [T / 2, 0, 0]);
    b.add(tor(0.25, 0.05, 5, 12, ), b.team, [-0.55, Y + 1.25, 0.49], [0, 0, 0]);
  },
  lightning_rod(b) {
    const ir = b.m(P.iron, { m: 0.5, r: 0.5 }), cu = b.m(P.copper, { m: 0.6, r: 0.35 });
    for (let i = 0; i < 3; i++) { const a = (i / 3) * T * 2 + 0.5; b.limb([Math.cos(a) * 0.75, Y, Math.sin(a) * 0.75], [0, Y + 1.4, 0], 0.06, ir); }
    b.add(cyl(0.35, 0.45, 0.25, 8), ir, [0, Y + 0.12, 0]);
    b.limb([0, Y + 0.2, 0], [0, Y + 3.2, 0], 0.07, P.steel);
    for (let i = 0; i < 8; i++) b.add(tor(0.16, 0.04, 5, 12), cu, [0, Y + 1.5 + i * 0.13, 0], [-T / 2, 0, 0]);
    b.add(sph(0.22, 10, 8), b.m(0xd6f6ff, { t: 0.8, e: 0x3ab8ff, ei: 1.4, r: 0.1 }), [0, Y + 3.25, 0]);
    b.add(cone(0.04, 0.5, 4), P.steel, [0, Y + 3.6, 0]);
    const arc = b.group([0, Y + 3.25, 0]);
    for (let i = 0; i < 3; i++) b.add(box(0.03, 0.03, 0.45), b.m(0xfff6a0, { e: 0xffe04a, ei: 1.6 }), [Math.cos(i * 2.1) * 0.25, (i - 1) * 0.08, Math.sin(i * 2.1) * 0.25], [0.4, i * 2.1, 0.6], null, arc);
    b.spin.push({ obj: arc, speed: 9 });
    b.add(box(0.5, 0.2, 0.05), b.team, [0, Y + 0.3, 0.42]);
  },
  mist_pylon(b) {
    const stone = b.m(0x8a9aa4, { r: 0.9 }), glass = b.m(0xd6f2ff, { t: 0.7, e: 0x5ab8e0, ei: 0.5, r: 0.1 });
    b.add(cyl(0.65, 0.8, 0.3, 6), 0x6a7882, [0, Y + 0.15, 0]);
    b.add(cyl(0.22, 0.38, 2.2, 6), stone, [0, Y + 1.4, 0]);
    b.add(tor(0.32, 0.05, 4, 6), b.team, [0, Y + 0.7, 0], [-T / 2, 0, 0]);
    const ring = b.group([0, Y + 2.2, 0]);
    for (let i = 0; i < 5; i++) { const a = (i / 5) * T * 2; b.add(box(0.12, 0.42, 0.28), glass, [Math.cos(a) * 0.55, 0, Math.sin(a) * 0.55], [0, -a, 0], null, ring); }
    b.spin.push({ obj: ring, speed: 0.7 });
    b.add(G('oct', () => new THREE.OctahedronGeometry(0.32)), glass, [0, Y + 2.75, 0], null, [0.8, 1.3, 0.8]);
    const mist = b.m(0xeef6fa, { t: 0.45, r: 1 });
    for (let i = 0; i < 6; i++) { const a = i * 1.05; b.add(sph(0.22 + (i % 3) * 0.06, 7, 5), mist, [Math.cos(a) * 0.65, Y + 0.35 + (i % 2) * 0.2, Math.sin(a) * 0.65], null, [1, 0.6, 1]).castShadow = false; }
  },

  thorn_wall(b) {
    const vine = b.m(0x4a3a22, { r: 0.9 }), vine2 = b.m(0x3f5a20, { r: 0.9 }), thorn = b.m(0xd8c89a), leaf = b.m(0x5f9e30, { r: 0.9 }), leaf2 = b.m(0x82bf44, { r: 0.9 });
    b.add(box(2.12, 0.24, 0.95), 0x5a4a32, [0, 0.12, 0]);
    // braided brambles: arching vines crossing in X's, running into the neighbouring segments
    const arcs = [[-1.06, 0.2, 1.06, 1.7, 0.18], [-1.06, 1.7, 1.06, 0.25, -0.15], [-1.06, 0.9, 1.06, 2.1, -0.05], [-1.06, 2.05, 1.06, 0.95, 0.1], [-1.06, 0.55, 1.06, 0.5, 0.25], [-1.06, 1.35, 1.06, 1.3, -0.25]];
    arcs.forEach(([x0, y0, x1, y1, z], i) => {
      const m = [(x0 + x1) / 2, (y0 + y1) / 2 + 0.25, z * -0.6];
      b.limb([x0, y0, z], m, i < 4 ? 0.13 : 0.09, i % 2 ? vine : vine2, b.g, 0.11);
      b.limb(m, [x1, y1, -z], i < 4 ? 0.11 : 0.08, i % 2 ? vine : vine2, b.g, 0.13);
    });
    for (let i = 0; i < 22; i++) { // hooked thorns bristling out of both faces
      const x = -0.98 + ((i * 0.53) % 1.96), y = 0.35 + ((i * 0.37) % 1.75), s = i % 2 ? 1 : -1;
      b.add(cone(0.055, 0.34, 4), thorn, [x, y, s * 0.2], [s * (T / 2 - 0.3), 0, ((i % 3) - 1) * 0.6]);
    }
    for (const x of [-0.7, 0.05, 0.72]) b.add(cone(0.07, 0.5, 4), thorn, [x, 2.3, 0], [0, 0, x * 0.4]);
    for (let i = 0; i < 7; i++) b.add(G('ico0.22', () => new THREE.IcosahedronGeometry(0.22, 0)), i % 2 ? leaf : leaf2, [-0.9 + i * 0.3, 0.5 + ((i * 0.61) % 1.5), (i % 2 ? 0.25 : -0.25)], [i, i * 2, 0], [1, 0.7, 1]);
    for (const s of [1, -1]) b.add(box(2.12, 0.1, 0.16), b.m(b.team, { e: b.team, ei: 0.35 }), [0, 0.22, s * 0.47]);
  },
  glass_wall(b) {
    const fr = b.m(P.steel, { m: 0.55, r: 0.4 }), glass = b.m(0x7fcff0, { t: 0.72, e: 0x2a8fd0, ei: 0.35, r: 0.08 });
    b.add(box(2.12, 0.2, 0.85), 0x5a6670, [0, 0.1, 0]);
    b.add(box(2.12, 0.1, 0.16), b.m(b.team, { e: b.team, ei: 0.35 }), [0, 0.2, 0.42]);
    b.add(box(2.12, 0.1, 0.16), b.m(b.team, { e: b.team, ei: 0.35 }), [0, 0.2, -0.42]);
    b.add(box(2.12, 1.75, 0.18), glass, [0, 1.07, 0]);
    for (const x of [-1.0, 0, 1.0]) b.add(box(0.1, 1.95, 0.26), fr, [x, 1.15, 0]);
    b.add(box(2.12, 0.08, 0.26), fr, [0, 0.25, 0]);
    b.add(box(2.12, 0.06, 0.24), fr, [0, 1.05, 0]);
    const crys = b.m(0x9fdcf6, { t: 0.88, e: 0x3aa8e0, ei: 0.6, r: 0.1 });
    const hs = [0.45, 0.7, 0.35, 0.6, 0.5];
    hs.forEach((h, i) => b.add(cone(0.12, h, 4), crys, [-0.8 + i * 0.4, 1.95 + h / 2, 0], [0, 0.4 * i, (i - 2) * 0.12]));
    b.add(box(0.3, 0.3, 0.05), b.m(b.team, { e: b.team, ei: 0.3 }), [-0.5, 0.6, 0.12]);
  },

  // ------------------------------------------------------------------- relics
  // Small monuments on a hexagonal plinth (drawn by relicBase).
  relic_obelisk(b) {
    const stone = b.m(0x8f8a82, { r: 0.9 });
    b.add(cyl(0.22, 0.36, 2.4, 4), stone, [0, Y + 0.5 + 1.2, 0], [0, T / 4, 0]);
    b.add(cone(0.27, 0.42, 4), b.m(b.team, { e: b.team, ei: 0.9 }), [0, Y + 3.1, 0], [0, T / 4, 0]);
    const rune = b.m(0xbff4ff, { e: P.cyan, ei: 1.6 });
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * T * 2;
      for (let k = 0; k < 3; k++) b.add(box(0.09, 0.16, 0.02), rune, [Math.sin(a) * 0.3, Y + 1.1 + k * 0.5, Math.cos(a) * 0.3], [0, a, 0]);
    }
  },
  relic_censer(b) {
    const ir = b.m(P.iron, { m: 0.5, r: 0.5 });
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * T * 2;
      b.limb([Math.cos(a) * 0.6, Y + 0.5, Math.sin(a) * 0.6], [0, Y + 2.7, 0], 0.045, ir);
    }
    const swing = b.group([0, Y + 2.7, 0]);
    b.limb([0, 0, 0], [0, -0.9, 0], 0.015, ir, swing);
    b.add(sph(0.36, 8, 6), b.m(P.brass, { m: 0.6, r: 0.35 }), [0, -1.15, 0], null, [1, 0.8, 1], swing);
    b.add(tor(0.33, 0.04, 5, 14), b.team, [0, -1.15, 0], [-T / 2, 0, 0], null, swing);
    b.add(sph(0.2, 8, 6), b.m(0xd8ff9a, { e: 0x7cff2a, ei: 1.5 }), [0, -0.92, 0], null, null, swing);
    for (let i = 0; i < 4; i++) b.add(sph(0.13 + i * 0.04, 6, 4), b.m(0xcfd8c0, { t: 0.4 }), [Math.sin(i * 1.9) * 0.12, -0.6 + i * 0.32, Math.cos(i * 1.9) * 0.12], null, null, swing);
    b.spin.push({ obj: swing, speed: 0.8 });
  },
  relic_dynamo(b) {
    const br = b.m(P.brass, { m: 0.6, r: 0.35 }), cu = b.m(P.copper, { m: 0.6, r: 0.35 });
    b.add(cyl(0.42, 0.5, 1.2, 10), br, [0, Y + 1.1, 0]);
    b.add(cyl(0.2, 0.2, 0.9, 8), b.m(0xc8f6ff, { e: P.cyan, ei: 1.7, t: 0.9 }), [0, Y + 2.1, 0]);
    const wheel = b.group([0, Y + 2.1, 0]);
    b.add(tor(0.62, 0.07, 6, 22), cu, [0, 0, 0], [-T / 2, 0, 0], null, wheel);
    for (let i = 0; i < 4; i++) b.add(box(1.24, 0.05, 0.06), cu, [0, 0, 0], [0, (i / 4) * T, 0], null, wheel);
    b.spin.push({ obj: wheel, speed: 3 });
    b.add(cyl(0.46, 0.46, 0.14, 10), b.team, [0, Y + 1.5, 0]);
    b.add(sph(0.12, 8, 6), b.m(P.amber, { e: P.amber, ei: 1.6 }), [0, Y + 2.65, 0]);
  },
  relic_seedstone(b) {
    const stone = b.m(0x8c8a7a, { r: 0.95 }), glow = b.m(0xd8ff9a, { e: 0x7cff2a, ei: 1.4 }), leaf = b.m(0x6fae3a);
    b.add(sph(0.55, 8, 6), stone, [0, Y + 1.15, 0], [0.2, 0.5, 0], [0.85, 1.25, 0.85]);
    for (let i = 0; i < 4; i++) b.add(box(0.05, 0.5, 0.04), glow, [Math.cos(i * 1.6) * 0.45, Y + 1.1 + (i % 2) * 0.2, Math.sin(i * 1.6) * 0.45], [0.3 * i, -i * 1.6, 0.4]);
    b.limb([0, Y + 1.8, 0], [0.12, Y + 2.4, 0.05], 0.05, 0x4f7a2a);
    for (const s of [1, -1]) b.add(cone(0.14, 0.45, 4), leaf, [0.12 + s * 0.2, Y + 2.35, 0.05], [0, 0, -s * 1.1]);
    b.add(tor(0.6, 0.05, 5, 16), b.team, [0, Y + 0.75, 0], [-T / 2, 0, 0]);
  },
  relic_moonwell(b) {
    const stone = b.m(0xb4b8c0, { r: 0.9 }), silver = b.m(0xe6eef6, { m: 0.6, r: 0.3 });
    b.add(cyl(0.7, 0.6, 0.45, 10, true), stone, [0, Y + 0.72, 0]);
    b.add(tor(0.7, 0.08, 5, 18), stone, [0, Y + 0.95, 0], [-T / 2, 0, 0]);
    b.add(cyl(0.64, 0.64, 0.04, 18), b.m(0xbfe0ff, { e: 0x6fa8ff, ei: 0.8, t: 0.85 }), [0, Y + 0.9, 0]);
    const moon = b.group([0, Y + 2.0, -0.1]);
    b.add(arc(0.55, 0.11, T * 1.25), silver, [0, 0, 0], [0, 0, -T * 0.12], null, moon);
    b.limb([0, Y + 0.95, -0.55], [0, Y + 1.5, -0.3], 0.05, stone);
    b.add(sph(0.08, 6, 4), b.m(0xffffff, { e: 0xbfd8ff, ei: 1.5 }), [0, 0.15, 0], null, null, moon);
    b.add(tor(0.75, 0.04, 5, 18), b.team, [0, Y + 0.55, 0], [-T / 2, 0, 0]);
  },
  relic_tideorb(b) {
    const br = b.m(P.brass, { m: 0.6, r: 0.35 }), water = b.m(0x7fd0ff, { t: 0.72, e: 0x1f86e0, ei: 0.6, r: 0.08 });
    for (let i = 0; i < 3; i++) { const a = (i / 3) * T * 2; b.limb([Math.cos(a) * 0.5, Y + 0.5, Math.sin(a) * 0.5], [Math.cos(a) * 0.35, Y + 1.7, Math.sin(a) * 0.35], 0.045, br); }
    b.add(tor(0.42, 0.05, 5, 16), br, [0, Y + 1.5, 0], [-T / 2, 0, 0]);
    b.add(sph(0.5, 12, 10), water, [0, Y + 2.05, 0]);
    b.add(sph(0.2, 8, 6), b.m(0xeaffff, { e: P.cyan, ei: 1.2 }), [0, Y + 2.05, 0]);
    const drops = b.group([0, Y + 2.05, 0]);
    for (let i = 0; i < 5; i++) b.add(sph(0.07, 6, 4), water, [Math.cos(i * 1.26) * 0.75, Math.sin(i * 2.5) * 0.15, Math.sin(i * 1.26) * 0.75], null, null, drops);
    b.spin.push({ obj: drops, speed: 1.6 });
    b.add(tor(0.52, 0.04, 5, 16), b.team, [0, Y + 0.6, 0], [-T / 2, 0, 0]);
  },
  relic_stormvane(b) {
    const ir = b.m(P.iron, { m: 0.5, r: 0.5 }), cu = b.m(P.copper, { m: 0.6, r: 0.35 });
    b.limb([0, Y + 0.4, 0], [0, Y + 2.7, 0], 0.06, ir);
    b.add(box(0.5, 0.08, 0.08), ir, [0, Y + 1.6, 0]);
    b.add(box(0.08, 0.08, 0.5), ir, [0, Y + 1.6, 0]);
    const vane = b.group([0, Y + 2.2, 0]);
    b.add(box(0.05, 0.05, 1.2), cu, [0, 0, 0], null, null, vane);
    b.add(cone(0.12, 0.3, 4), cu, [0, 0, 0.7], [T / 2, 0, 0], null, vane);
    b.add(box(0.03, 0.35, 0.3), b.team, [0, 0, -0.55], null, null, vane);
    b.spin.push({ obj: vane, speed: 0.5 });
    const cups = b.group([0, Y + 2.75, 0]);
    for (let i = 0; i < 3; i++) { const a = (i / 3) * T * 2; b.limb([0, 0, 0], [Math.cos(a) * 0.45, 0, Math.sin(a) * 0.45], 0.02, ir, cups); b.add(hemi(0.12), cu, [Math.cos(a) * 0.45, 0, Math.sin(a) * 0.45], [0, -a, T / 2], null, cups); }
    b.spin.push({ obj: cups, speed: 5 });
    b.add(cone(0.05, 0.4, 3), b.m(0xfff2a0, { e: 0xffd23a, ei: 1.5 }), [0, Y + 3.0, 0], [0, 0, 0.5]);
  },
  relic_lens(b) {
    const br = b.m(P.brass, { m: 0.6, r: 0.35 });
    b.limb([0, Y + 0.4, 0], [0, Y + 1.5, 0], 0.08, P.iron);
    const head = b.group([0, Y + 2.2, 0]);
    b.add(tor(0.68, 0.08, 6, 24), br, [0, 0, 0], null, null, head);
    b.add(cyl(0.64, 0.64, 0.05, 24), b.m(0xd8f4ff, { t: 0.45, e: 0x6fd4ff, ei: 0.5, r: 0.1 }), [0, 0, 0], [T / 2, 0, 0], null, head);
    b.add(tor(0.78, 0.035, 5, 24), b.team, [0, 0, 0], null, null, head);
    b.limb([0, -0.75, 0], [0, -0.68, 0], 0.1, br, head);
    b.spin.push({ obj: head, speed: 0.7 });
  },
};

// Builders drawn without the round base (wall segments, relics on a plinth).
const BASELESS = new Set(['bone_wall', 'brass_barricade', 'thorn_wall', 'glass_wall']);
const RELIC = new Set(['relic_obelisk', 'relic_censer', 'relic_dynamo', 'relic_lens', 'relic_seedstone', 'relic_moonwell', 'relic_tideorb', 'relic_stormvane']);
// What a model is made of: picks its death (shatter: bone/glass, crumble: construct/wall/wood/stone,
// dissolve: spirit, fall: beast/flesh) and the colour of the debris.
const MATTER = {
  skeleton: 'bone', bonehound: 'bone', bone_colossus: 'bone', bone_wall: 'wall', wraith: 'spirit', grave_totem: 'stone',
  plague_cauldron: 'construct', automaton: 'construct', mortar: 'construct', steam_knight: 'construct', gyrocopter: 'construct',
  tesla_coil: 'construct', turret: 'construct', shield_pylon: 'construct', drone: 'construct', signal_drone: 'construct',
  brass_barricade: 'wall', wolf: 'beast', stag: 'beast', hawk: 'beast', treant: 'wood', grove_heart: 'wood', briar_trap: 'wood',
  thorn_wall: 'wall', sporeling: 'spirit', dryad: 'spirit', gale_sprite: 'spirit', glass_golem: 'glass', glass_wall: 'glass',
  lightning_rod: 'construct', mist_pylon: 'stone',
};
const DEBRIS = {
  bone: [0xeadfc4, 0xc8b991], glass: [0xbfeeff, 0x7fd0f0, 0xffffff], construct: [0x8a939b, 0xc99a3e, 0x4a4b50], wall: [0x9d978c, 0x7d6a50],
  wood: [0x6b4b30, 0x5c9a34], stone: [0xa49e92, 0x8a857a], beast: [0xb8ad98], flesh: [0xb8ad98],
};
const SPIRIT = { wraith: 0x8fd8e0, sporeling: 0xa8d860, dryad: 0x8fcf6a, gale_sprite: 0x9fe0d8 };
export const matterOf = (key) => MATTER[key] || (RELIC.has(key) ? 'stone' : 'flesh');
export const debrisColors = (key) => (matterOf(key) === 'spirit' ? [SPIRIT[key] ?? 0xcfe8ee] : DEBRIS[matterOf(key)] ?? DEBRIS.flesh);
export const isWallModel = (key) => BASELESS.has(key);

function relicBase(b) {
  const stone = b.m(0xb9b3a7, { r: 0.95 });
  b.add(cyl(1.0, 1.08, 0.28, 6), stone, [0, 0.14, 0]);
  b.add(cyl(0.78, 0.86, 0.22, 6), 0xa39d91, [0, 0.38, 0], [0, T / 6, 0]);
  b.add(tor(0.95, 0.06, 4, 6), b.m(b.team, { e: b.team, ei: 0.5 }), [0, 0.29, 0], [-T / 2, 0, T / 6]);
}

export const MODEL_KEYS = Object.keys(builders);

// Commander banner: a tall pennant in team colour so the leader reads at a glance.
function banner(b) {
  b.limb([-0.75, Y, -0.6], [-0.75, Y + 3.6, -0.6], 0.035, P.wood);
  b.add(box(0.03, 0.7, 0.9), b.m(b.team, { e: b.team, ei: 0.25 }), [-0.75, Y + 3.15, -0.15]);
  b.add(sph(0.08, 6, 4), b.m(P.brass, { m: 0.6 }), [-0.75, Y + 3.65, -0.6]);
}

/**
 * buildModel(key, owner, radius, {commander, figure}) -> THREE.Group
 * `figure` scales the figure's height (width grows half as much) above an unchanged base,
 * so miniatures read at table distance without crowding each other's bases.
 * userData: { key, spin:[{obj,speed}], bob:Object3D|undefined, height, wall:boolean, fig (the figure group above
 *   the base), figScale, matter: 'bone'|'glass'|'construct'|'wall'|'wood'|'stone'|'spirit'|'beast'|'flesh' }
 */
export function buildModel(key, owner, radius = 0.6, opts = {}) {
  const k = builders[key] ? key : 'pawn';
  const b = new B(owner);
  const root = b.g;
  if (RELIC.has(k)) relicBase(b);
  else if (!BASELESS.has(k)) base(b);
  const fig = b.group();
  b.g = fig;
  builders[k](b);
  if (opts.commander) banner(b);
  const f = opts.figure ?? 1, w = 1 + (f - 1) * 0.5;
  fig.scale.set(w, f, w);
  b.g = root;
  root.scale.setScalar(radius);
  root.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(root);
  root.userData = { key: k, spin: b.spin, bob: fig.userData.bob, height: bb.max.y, wall: BASELESS.has(k), fig, figScale: fig.scale.clone(), matter: matterOf(k) };
  return root;
}

export function disposeModel(g) {
  g.traverse((o) => { if (o.isMesh && o.material?.dispose) o.material.dispose(); });
}
