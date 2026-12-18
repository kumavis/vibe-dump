// Clean white studio: renderer setup, ground, chalk lines, lights, wells.
import * as THREE from 'three';
import { teamColor } from './models.js';

export const FIELD = { minX: -24, maxX: 24, minZ: -16, maxZ: 16 };
export const BG = 0xffffff;
// Ground fade into the background, as [start, end] distances from the table centre. The field's
// corners sit at ~29, so the whole table and its near surroundings keep the full ground tone.
const GROUND_FADE = [40, 110];

export function createRenderer(canvas) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true });
  r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.0;
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.setClearColor(BG, 1);
  return r;
}

// Chalk-on-white field markings drawn into a canvas texture.
function chalkTexture() {
  const W = FIELD.maxX - FIELD.minX, H = FIELD.maxZ - FIELD.minZ, ppu = 40, pad = 1;
  const c = document.createElement('canvas');
  c.width = (W + pad * 2) * ppu; c.height = (H + pad * 2) * ppu;
  const g = c.getContext('2d');
  const X = (x) => (x - FIELD.minX + pad) * ppu, Z = (z) => (z - FIELD.minZ + pad) * ppu;
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const chalk = (x1, z1, x2, z2, width, color, alpha, dash) => {
    g.strokeStyle = color; g.lineCap = 'round';
    for (let pass = 0; pass < 3; pass++) {
      g.globalAlpha = alpha * (pass === 0 ? 1 : 0.4);
      g.lineWidth = width * (pass === 0 ? 1 : 0.6);
      g.setLineDash(dash ? dash.map((d) => d * ppu) : []);
      const j = () => (rnd() - 0.5) * width * 0.6;
      g.beginPath(); g.moveTo(X(x1) + j(), Z(z1) + j()); g.lineTo(X(x2) + j(), Z(z2) + j()); g.stroke();
    }
    g.globalAlpha = 1;
  };
  const ink = '#7f8794';
  for (let x = FIELD.minX + 4; x < FIELD.maxX; x += 4) chalk(x, FIELD.minZ, x, FIELD.maxZ, 1.6, ink, 0.12);
  for (let z = FIELD.minZ + 4; z < FIELD.maxZ; z += 4) chalk(FIELD.minX, z, FIELD.maxX, z, 1.6, ink, 0.12);
  chalk(0, FIELD.minZ, 0, FIELD.maxZ, 3, ink, 0.45, [0.6, 0.5]);
  // No fixed deploy zones: each side deploys at or behind its commander's line, which the
  // BoardView draws live (it moves with the commander).
  const b = [[FIELD.minX, FIELD.minZ], [FIELD.maxX, FIELD.minZ], [FIELD.maxX, FIELD.maxZ], [FIELD.minX, FIELD.maxZ]];
  for (let i = 0; i < 4; i++) chalk(...b[i], ...b[(i + 1) % 4], 5, '#5f6672', 0.6);
  // tick marks every unit along the long edges, like a measuring tape
  for (let x = FIELD.minX + 1; x < FIELD.maxX; x++) {
    const l = x % 4 === 0 ? 0.7 : 0.35;
    chalk(x, FIELD.minZ, x, FIELD.minZ + l, 1.5, '#5f6672', 0.4);
    chalk(x, FIELD.maxZ, x, FIELD.maxZ - l, 1.5, '#5f6672', 0.4);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return { tex, w: W + pad * 2, h: H + pad * 2 };
}

/** buildStage(scene) -> { ground, keyLight, hemi } */
export function buildStage(scene) {
  scene.background = new THREE.Color(BG);
  // No scene fog: minis, props and highlights stay crisp at every zoom. Only the ground fades,
  // radially from the table centre, into the exact background white (mixed after tone mapping
  // and colour-space conversion, so the far ground is pixel-identical to the clear colour and
  // there is no hard edge or grey band at the horizon).
  const groundMat = new THREE.MeshStandardMaterial({ color: 0xf8f7f3, roughness: 1, metalness: 0 });
  groundMat.onBeforeCompile = (sh) => {
    sh.uniforms.uFade = { value: new THREE.Vector2(GROUND_FADE[0], GROUND_FADE[1]) };
    sh.uniforms.uBg = { value: new THREE.Color(BG) };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vGroundXZ;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGroundXZ = (modelMatrix * vec4(position, 1.0)).xz;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vGroundXZ;\nuniform vec2 uFade;\nuniform vec3 uBg;')
      .replace('#include <dithering_fragment>', 'gl_FragColor.rgb = mix(gl_FragColor.rgb, uBg, smoothstep(uFade.x, uFade.y, length(vGroundXZ)));\n#include <dithering_fragment>');
  };
  const ground = new THREE.Mesh(new THREE.CircleGeometry(GROUND_FADE[1] + 10, 96), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  ground.name = 'ground';
  scene.add(ground);

  const { tex, w, h } = chalkTexture();
  const lines = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }),
  );
  lines.rotation.x = -Math.PI / 2;
  lines.position.y = 0.005;
  lines.receiveShadow = true;
  lines.renderOrder = 1;
  scene.add(lines);

  const hemi = new THREE.HemisphereLight(0xffffff, 0xd9d3c8, 3.6);
  scene.add(hemi);
  const keyLight = new THREE.DirectionalLight(0xfffaf0, 4.2);
  keyLight.position.set(-22, 40, 18);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(4096, 4096);
  const sc = keyLight.shadow.camera;
  sc.left = -34; sc.right = 34; sc.top = 26; sc.bottom = -26; sc.near = 5; sc.far = 110;
  keyLight.shadow.bias = -0.0004;
  keyLight.shadow.normalBias = 0.03;
  scene.add(keyLight);
  scene.add(keyLight.target);
  return { ground, keyLight, hemi };
}

// ------------------------------------------------------------------- wells
function ringGeo(r, w, seg = 64) { return new THREE.RingGeometry(r - w / 2, r + w / 2, seg); }

/**
 * buildWell(well) -> { group, setOwner(owner), pulse(t 0..1), update(time) }
 * Shallow stone basin with a glowing pool; ground ring marks the capture radius.
 * `well.type === 'archive'`: square violet-grey frame, warm parchment glow, floating open book + tablets.
 */
export function buildWell(well) {
  const group = new THREE.Group();
  group.position.set(well.x, 0, well.z);
  const br = Math.min(1.5, Math.max(0.8, well.radius * 0.45));
  const stone = new THREE.MeshStandardMaterial({ color: 0xbcb6aa, roughness: 0.95, flatShading: true });
  const lip = new THREE.Mesh(new THREE.TorusGeometry(br, br * 0.2, 6, well.type === 'archive' ? 4 : 14), stone);
  lip.rotation.x = -Math.PI / 2; lip.position.y = br * 0.12; lip.scale.z = 0.7;
  if (well.type === 'archive') { lip.rotation.z = Math.PI / 4; stone.color.set(0xa9a6b4); }
  lip.castShadow = lip.receiveShadow = true;
  group.add(lip);
  for (let i = 0; i < 7; i++) { // chunky stones around the lip
    const a = (i / 7) * Math.PI * 2 + 0.3;
    const st = new THREE.Mesh(new THREE.DodecahedronGeometry(br * 0.22, 0), stone);
    st.position.set(Math.cos(a) * br * 1.18, br * 0.1, Math.sin(a) * br * 1.18);
    st.rotation.set(i, i * 2, 0); st.scale.y = 0.6;
    st.castShadow = st.receiveShadow = true;
    group.add(st);
  }
  const floor = new THREE.Mesh(new THREE.CircleGeometry(br * 0.95, 24), new THREE.MeshStandardMaterial({ color: 0x8d877c, roughness: 1 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = 0.02;
  group.add(floor);
  const poolMat = new THREE.MeshBasicMaterial({ color: 0xaaaaaa, transparent: true, opacity: 0.9, toneMapped: false });
  const pool = new THREE.Mesh(new THREE.CircleGeometry(br * 0.85, 24), poolMat);
  pool.rotation.x = -Math.PI / 2; pool.position.y = br * 0.14;
  group.add(pool);
  // Mana wells float a crystal; the archive (centre) floats an open book ringed by tablets.
  const archive = well.type === 'archive';
  const crystalMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xaaaaaa, emissiveIntensity: 1, flatShading: true, roughness: 0.3 });
  const crystal = new THREE.Group();
  const orbit = new THREE.Group();
  if (!archive) {
    const m = new THREE.Mesh(new THREE.OctahedronGeometry(br * 0.3), crystalMat);
    m.scale.y = 1.7; m.castShadow = true; crystal.add(m);
  } else {
    const cover = new THREE.MeshStandardMaterial({ color: 0x5a3a2a, roughness: 0.8, flatShading: true });
    for (const s of [1, -1]) {
      const half = new THREE.Group(); half.rotation.z = s * 0.38; crystal.add(half);
      const c = new THREE.Mesh(new THREE.BoxGeometry(br * 0.55, br * 0.04, br * 0.75), cover);
      c.position.x = s * br * 0.27; c.castShadow = true; half.add(c);
      const pg = new THREE.Mesh(new THREE.BoxGeometry(br * 0.5, br * 0.06, br * 0.68), crystalMat);
      pg.position.set(s * br * 0.26, br * 0.045, 0); half.add(pg);
    }
    const tabMat = new THREE.MeshStandardMaterial({ color: 0xd9d2c2, roughness: 0.7, flatShading: true, emissive: 0x000000 });
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const t = new THREE.Mesh(new THREE.BoxGeometry(br * 0.22, br * 0.3, br * 0.04), tabMat);
      t.position.set(Math.cos(a) * br * 0.95, 0, Math.sin(a) * br * 0.95); t.rotation.y = -a + Math.PI / 2; t.castShadow = true;
      orbit.add(t);
    }
    orbit.userData.tabMat = tabMat;
  }
  crystal.position.y = br * 0.9;
  if (archive) crystal.scale.setScalar(1.5);
  group.add(crystal, orbit);
  const haloMat = new THREE.MeshBasicMaterial({ color: 0xaaaaaa, transparent: true, opacity: 0.25, depthWrite: false, toneMapped: false });
  const halo = new THREE.Mesh(new THREE.CircleGeometry(br * 2.2, 32), haloMat);
  halo.rotation.x = -Math.PI / 2; halo.position.y = 0.012;
  group.add(halo);
  const capMat = new THREE.MeshBasicMaterial({ color: 0x999999, transparent: true, opacity: 0.55, depthWrite: false });
  const segs = 24, cap = new THREE.Group();
  for (let i = 0; i < segs; i++) {
    const m = new THREE.Mesh(new THREE.RingGeometry(well.radius - 0.07, well.radius + 0.07, 6, 1, (i / segs) * Math.PI * 2, (Math.PI * 2) / segs * 0.6), capMat);
    cap.add(m);
  }
  cap.rotation.x = -Math.PI / 2; cap.position.y = 0.015;
  group.add(cap);
  const fillMat = new THREE.MeshBasicMaterial({ color: 0x999999, transparent: true, opacity: 0.05, depthWrite: false });
  const fill = new THREE.Mesh(new THREE.CircleGeometry(well.radius, 48), fillMat);
  fill.rotation.x = -Math.PI / 2; fill.position.y = 0.01;
  group.add(fill);
  const pulseMat = new THREE.MeshBasicMaterial({ color: 0x999999, transparent: true, opacity: 0, depthWrite: false });
  const pulseRing = new THREE.Mesh(ringGeo(1, 0.12), pulseMat);
  pulseRing.rotation.x = -Math.PI / 2; pulseRing.position.y = 0.03;
  group.add(pulseRing);

  let owner = undefined;
  const api = {
    group,
    radius: well.radius,
    get owner() { return owner; },
    setOwner(o) {
      owner = o;
      const c = new THREE.Color(teamColor(o));
      const glow = o == null ? new THREE.Color(archive ? 0xf3e6b8 : 0xd8d8d4) : c.clone().lerp(new THREE.Color(archive ? 0xfff2c8 : 0xffffff), archive ? 0.5 : 0.25);
      poolMat.color.copy(glow);
      haloMat.color.copy(o == null ? new THREE.Color(0xbdbdb8) : c);
      haloMat.opacity = o == null ? 0.12 : 0.2;
      crystalMat.emissive.copy(o == null ? new THREE.Color(archive ? 0xc9a648 : 0x777777) : archive ? c.clone().lerp(new THREE.Color(0xffd27a), 0.45) : c);
      orbit.userData.tabMat?.emissive.copy(o == null ? new THREE.Color(0x000000) : c).multiplyScalar(0.35);
      crystalMat.color.copy(glow);
      capMat.color.copy(o == null ? new THREE.Color(0x8a8a88) : c);
      fillMat.color.copy(capMat.color);
      fillMat.opacity = o == null ? 0.03 : 0.07;
      pulseMat.color.copy(capMat.color);
    },
    pulse(t) { // t in 0..1, expanding ring
      pulseRing.scale.setScalar(br + (well.radius * 1.3 - br) * t);
      pulseMat.opacity = t >= 1 ? 0 : 0.8 * (1 - t);
      crystal.scale.setScalar((archive ? 1.5 : 1) * (1 + 0.4 * Math.sin(t * Math.PI)));
    },
    update(time) {
      crystal.position.y = br * (0.9 + 0.12 * Math.sin(time * 1.6 + well.x));
      crystal.rotation.y = archive ? Math.sin(time * 0.5) * 0.5 : time * 0.7;
      orbit.position.y = crystal.position.y; orbit.rotation.y = time * 0.5;
      cap.rotation.z = time * 0.05;
    },
  };
  api.setOwner(well.owner ?? null);
  return api;
}
