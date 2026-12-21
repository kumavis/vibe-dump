// src/micro/particles.js — WP4. Stateless instanced particles (SPEC §5.8). Emitters come from state.particles
// (re-read on state:changed); the tier budget B (600 tier 0, 4,000 tiers 1-2) is split deterministically
// n_i = floor(B * rate_i / sum(rate)) over the emitters active at the scenario second, so physical rate RATIOS survive
// any budget (e.g. TEWL vapour between zones). One InstancedMesh per particle kind; per-frame motion is the vertex
// shader evaluating p(i, seed, sec, animT) (animT = 0 when frozen: screenshots are deterministic). 'surface' and
// 'wound' regions ride the live surface through sd_layers in the shader.
// UV photons: UVB stops 90 % in the epidermis and 15 % of those entering the viable epidermis reach the basal
// layer; UVA reaches the dermis in 45 % (§2.8 uvbEpidermalAbsorbed, uvbReachingBasal, uvaReachingDermis).
// Symbolic markers (photons, vapour, micelles, lipids, cytokines, scissors) are drawn at a size proportional to the
// visible height (declared "symbolic" by the scenarios' info cards); cells (RBCs, platelets, neutrophils,
// macrophages, keratinocytes, the tagged cell) keep their true size.

import {
  InstancedMesh, InstancedBufferAttribute, DynamicDrawUsage, ShaderMaterial, OctahedronGeometry, Group, DoubleSide, Vector3,
} from 'three'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { PARTICLE_NAMES, TIER_CAPS, LOD, ENUMS } from '../core/contract.js'
import { ZONEF_MACROS } from '../core/pack.js'
import { getLayout } from '../core/layout.js'
import { val } from '../data/anatomy.js'
import { glf } from '../core/glsl/hash.glsl.js'
import { CORE_CHUNKS } from './material.js'
import { MICRO_GLSL } from './zonetex.js'
import { lin, v3, mixc } from './colors.js'

const UVB_EPI = val('uvbEpidermalAbsorbed') // 0.90
const UVB_BASAL = val('uvbReachingBasal') // 0.15
const UVA_DERMIS = val('uvaReachingDermis') // 0.45
const FILM_SUNSCREEN = ENUMS['surface.film.kind'].indexOf('sunscreen')
const ZM = ZONEF_MACROS

/** Per-kind visual: [colour (linear), true size um or 0 = symbolic, period s (ambient loop), symbolic size factor]. */
const KIND = {
  'uv-b': [lin('uvbPhoton'), 0, 1.6, 1],
  'uv-a': [lin('uvaPhoton'), 0, 1.6, 1],
  'water-vapour': [lin('waterVapour'), 0, 4, 0.8],
  steam: [mixc(lin('waterVapour'), [1, 1, 1], 0.5), 0, 3, 1.6],
  micelle: [lin('filmLather'), 0, 3, 0.7],
  'lipid-bead': [lin('filmCeramide'), 0, 5, 0.7],
  humectant: [lin('filmHumectant'), 0, 5, 0.6],
  'lamellar-release': [lin('filmCeramide'), 0, 4, 0.5],
  hapten: [lin('serum'), 0, 6, 0.6],
  ros: [lin('erythemaTint'), 0, 2, 0.5],
  'mmp-scissor': [lin('scarImmature'), 0, 6, 0.9],
  histamine: [lin('interstitialFluid'), 0, 3, 0.5],
  il17: [lin('psoriasisPlaque'), 0, 4, 0.5],
  'tagged-cell': [lin('uvaPhoton'), 12, 0, 0],
  ice: [lin('septumFascia'), 0, 8, 0.9],
  'rbc-flow': [lin('rbc'), val('rbcUm')[0], 2.5, 0],
  platelet: [mixc(lin('cellCytoplasm'), lin('rbc'), 0.2), val('plateletUm')[0], 3, 0],
  'neutrophil-crawl': [lin('neutrophilLiving'), val('neutrophilUm'), 30, 0],
  'macrophage-crawl': [lin('cellCytoplasm'), val('macrophageUm'), 40, 0],
  'keratinocyte-crawl': [lin('viableEpidermis'), 12, 40, 0],
}
const REGION = { box: 0, surface: 1, follicle: 2, wound: 3, vessel: 4 }

const VS = /* glsl */ `
attribute vec4 aP;   // i (instance index within its emitter), seed, region code, zone row
attribute vec4 aA;   // region params A
attribute vec4 aB;   // region params B
attribute vec4 aK;   // kind index, from sec, to sec, n of the emitter
uniform float uPartSec;
uniform vec3 uPWin0; // main viewport window (cx, cy, half size): surface particles are spread where they are seen
uniform vec3 uPWin1; // magnifier window (half size 0 = inactive)
uniform float uPMag; // 1 = the magnifier-only pool (layer MAGNIFIER): draws the symbolic particles of the magnifier window
varying vec3 vCol;
varying float vAlpha;
varying vec3 vN;
const vec3 PCOL[${PARTICLE_NAMES.length}] = vec3[${PARTICLE_NAMES.length}](${PARTICLE_NAMES.map((k) => v3(KIND[k][0])).join(', ')});
const vec4 PVIS[${PARTICLE_NAMES.length}] = vec4[${PARTICLE_NAMES.length}](${PARTICLE_NAMES.map((k) => `vec4(${glf(KIND[k][1])}, ${glf(KIND[k][2])}, ${glf(KIND[k][3])}, 0.0)`).join(', ')});
float ph(float i, float seed, float k) { return sd_hash01(uvec3(uint(i), uint(seed), uint(k))); }
vec2 zonePoint(float i, float seed, int zone, vec4 A, vec4 B) {
  // rejection-sample the block footprint (or A.xy..B.xy) for a point inside the zone (w >= 0.5)
  vec2 lo = A.xy; vec2 hi = B.xy;
  vec2 p = mix(lo, hi, vec2(ph(i, seed, 1.0), ph(i, seed, 2.0)));
  if (zone <= 0) return p;
  for (int t = 0; t < 6; t++) {
    float e;
    if (sd_zoneWeight(zone, p, e) >= 0.5) return p;
    p = mix(lo, hi, vec2(ph(i, seed, 3.0 + float(t)), ph(i, seed, 13.0 + float(t))));
  }
  return vec2(1e3);
}
void main() {
  int kind = int(aK.x + 0.5);
  float i = aP.x;
  float seed = aP.y;
  int region = int(aP.z + 0.5);
  int zone = int(aP.w + 0.5);
  vec4 vis = PVIS[kind];
  float H = uViewH;
  float size = vis.x > 0.0 ? 0.5 * vis.x * 1e-3 : 0.004 * H * vis.z;
  float period = max(0.5, vis.y);
  float phase = fract(uAnimT / period + ph(i, seed, 0.0));
  float r1 = ph(i, seed, 21.0);
  float r2 = ph(i, seed, 22.0);
  vec3 c = vec3(0.0);
  vec3 stretch = vec3(1.0);
  float alpha = 1.0;
  bool hide = uPartSec < aK.y || uPartSec > aK.z;
  if (region == ${REGION.box}) {
    c = mix(aA.xyz, aB.xyz, vec3(ph(i, seed, 1.0), ph(i, seed, 2.0), ph(i, seed, 3.0)));
  } else if (region == ${REGION.follicle}) {
    // around a follicle orifice, down the canal (A = orifice, B = axis dir)
    float t = ph(i, seed, 4.0) * 0.25;
    float a = ph(i, seed, 5.0) * 6.2832;
    c = aA.xyz + aB.xyz * t + vec3(cos(a), sin(a), 0.0) * 0.03;
  } else if (region == ${REGION.wound}) {
    vec2 d = aB.xy - aA.xy;
    vec2 n = normalize(vec2(-d.y, d.x) + 1e-9);
    vec2 p = aA.xy + d * ph(i, seed, 1.0) + n * (ph(i, seed, 2.0) - 0.5) * aA.z;
    p = clamp(p, vec2(-5.0), vec2(5.0));
    LayerStack s = sd_layers(p, sd_sampleZones(p));
    c = vec3(p, s.zTop - ph(i, seed, 3.0) * aA.w);
  } else if (region == ${REGION.vessel}) {
    // capillary loops near (A.xy): a papilla of the core lattice, up the arterial limb and down the venous one
    vec2 q = aA.xy + (vec2(ph(i, seed, 1.0), ph(i, seed, 2.0)) - 0.5) * 0.4;
    int j0 = int(floor(q.y / SD_PAPILLA_ROW_MM + 0.5));
    int i0 = int(floor(q.x / SD_PAPILLA_A_MM - 0.5 * float(j0) + 0.5));
    vec2 pc = sd_papillaCentre(i0, j0);
    LayerStack s = sd_layers(pc, sd_sampleZones(pc));
    float u = fract(phase + ph(i, seed, 6.0));
    float top = s.dermTop - 0.011;
    float side = u < 0.5 ? -1.0 : 1.0;
    float t = u < 0.5 ? u * 2.0 : (1.0 - u) * 2.0;
    c = vec3(pc + vec2(side * 0.0055, 0.0), mix(s.papBot, top, t));
  } else {
    // symbolic emitters are visual: their particles are spread over the visible window of the main view (odd ones
    // over the magnifier's when it is open), so a fixed budget reads the same at every zoom (rates stay in ratio)
    bool magWin = uPWin1.z > 0.0 && mod(i, 2.0) > 0.5;
    // the magnifier's share is drawn only by the magnifier-only pool, so the main view never shows a dense column of
    // big symbolic markers over the inset's small target
    if (magWin != (uPMag > 0.5)) hide = true;
    vec3 win = magWin ? uPWin1 : uPWin0;
    vec2 lo = clamp(win.xy - win.z, vec2(-4.98), vec2(4.98));
    vec2 hi = clamp(win.xy + win.z, vec2(-4.98), vec2(4.98));
    vec2 p = zonePoint(i, seed, zone, vec4(lo, 0.0, 0.0), vec4(hi, 0.0, 0.0));
    if (p.x > 100.0) hide = true;
    p = clamp(p, vec2(-5.0), vec2(5.0));
    ZoneF zf = sd_sampleZones(p);
    LayerStack s = sd_layers(p, zf);
    c = vec3(p, s.filmTop);
    // kind-specific motion relative to the live surface
    if (kind == 0 || kind == 1) {
      // UV photons: fall from above, stop at a sampled depth (90 % of UVB in the epidermis, 15 % of those reaching
      // the viable epidermis get to the basal layer; 45 % of UVA reaches the dermis)
      float stopZ;
      // a sunscreen film stops all but 1/SPF of the burning (UVB) photons (SPF is an erythemal, UVB-weighted
      // measure); UVA is attenuated by 1/max(1, SPF/3) (design: the broad-spectrum UVA-PF >= SPF/3 convention)
      bool screen = int(${ZM['surface.film.kind']}(zf) + 0.5) == ${FILM_SUNSCREEN} && s.filmTop - s.zTop > 1e-6;
      float spf = max(1.0, ${ZM['surface.film.spf']}(zf));
      float trans = kind == 0 ? 1.0 / spf : 1.0 / max(1.0, spf / 3.0);
      if (screen && ph(i, seed, 24.0) >= trans) stopZ = mix(s.filmTop, s.zTop, r2);
      else if (kind == 0) {
        if (r1 > ${glf(UVB_EPI)}) stopZ = mix(s.dej, s.papBot, r2);
        else if (r2 < ${glf(UVB_BASAL)}) stopZ = mix(s.sbTop, s.dej, ph(i, seed, 23.0));
        else stopZ = mix(s.zTop, s.sbTop, ph(i, seed, 23.0));
      } else {
        if (r1 < ${glf(UVA_DERMIS)}) stopZ = mix(s.dej, s.papBot - 0.08, r2);
        else stopZ = mix(s.zTop, s.dej, r2);
      }
      float startZ = s.filmTop + 0.35 * H;
      c.z = mix(startZ, stopZ, min(1.0, phase * 1.25));
      stretch = vec3(0.6, 0.6, 6.0);
      alpha = phase > 0.8 ? 1.0 - (phase - 0.8) * 5.0 : 1.0;
    } else if (kind == 2 || kind == 3) {
      c.z = s.filmTop + phase * 0.5 * H;
      c.xy += vec2(sin(phase * 6.0 + r1 * 6.28), cos(phase * 5.0 + r2 * 6.28)) * 0.02 * H;
      alpha = (1.0 - phase) * 0.7;
    } else if (kind == 4) {
      c.z = s.filmTop - 0.002 + 0.004 * sin(phase * 6.28 + r1 * 6.28);
    } else if (kind == 5 || kind == 6 || kind == 8) {
      c.z = mix(s.filmTop + 0.01, mix(s.zTop, s.scBot, 0.6 * r2), min(1.0, phase * 1.5));
      if (kind == 8) c.z = mix(s.filmTop + 0.01, mix(s.zTop, s.dej, r2), min(1.0, phase * 1.2));
    } else if (kind == 7) {
      c.z = s.scBot + 0.003 * phase;
    } else if (kind == 9 || kind == 12) {
      c.z = mix(s.zTop, s.dej, r2) ;
      c.xy += vec2(sin(phase * 12.0 + r1 * 9.0), cos(phase * 11.0 + r2 * 7.0)) * 0.004;
    } else if (kind == 10 || kind == 11) {
      c.z = mix(s.dej - 0.02, s.dermBot + 0.6, r2);
      c.xy += vec2(sin(phase * 6.28), cos(phase * 6.28)) * 0.01;
    } else if (kind == 13) {
      // tagged cell (psoriasis race): rides from the basal layer to the surface over [from, to] (scenario time)
      float prog = clamp((uPartSec - aK.y) / max(1.0, aK.z - aK.y), 0.0, 1.0);
      c.z = mix(s.dej + 0.006, s.zTop - 0.003, prog);
      stretch = vec3(1.0, 1.0, mix(1.0, 0.15, prog));
      hide = uPartSec < aK.y;
    } else if (kind == 14) {
      c.z = s.filmTop + 0.003;
    } else if (kind >= 17) {
      c.z = mix(s.zTop, s.dej, r2);
    }
  }
  if (region == ${REGION.box} && kind == 13) {
    // tagged cell in a box region: same race kinematics through the live stack at the box centre
    LayerStack s = sd_layers(c.xy, sd_sampleZones(c.xy));
    float prog = clamp((uPartSec - aK.y) / max(1.0, aK.z - aK.y), 0.0, 1.0);
    c.z = mix(s.dej + 0.006, s.zTop - 0.003, prog);
    stretch = vec3(1.0, 1.0, mix(1.0, 0.15, prog));
    hide = uPartSec < aK.y;
  }
  if (uPMag > 0.5 && region != ${REGION.surface}) hide = true; // non-symbolic regions: the main pool serves both views
  if (hide) { gl_Position = vec4(0.0, 0.0, 2.0, 1.0); vAlpha = 0.0; return; }
  vec3 world = c + position * size * stretch;
  vec4 mvPosition = viewMatrix * vec4(world, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  #include <clipping_planes_vertex>
  vCol = PCOL[kind];
  vAlpha = alpha;
  vN = normal;
}
`
const FS = /* glsl */ `
varying vec3 vCol;
varying float vAlpha;
varying vec3 vN;
void main() {
  #include <clipping_planes_fragment>
  if (vAlpha <= 0.0 || (vAlpha < 1.0 && vAlpha < sd_bayer4(gl_FragCoord.xy + vec2(2.0, 0.0)))) discard;
  float l = 0.6 + 0.4 * clamp(normalize(vN).z, 0.0, 1.0);
  gl_FragColor = vec4(vCol * l, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`

/** §5.8 allocation (pure): the emitters active at `sec` share the budget n_i = floor(B * rate_i / sum(rate)). */
export function allocateParticles(particles, sec, budget) {
  const em = (particles ?? []).filter((e) => sec >= (e.from ?? 0) && sec <= (e.to ?? Infinity) && (e.rate ?? 1) > 0 && PARTICLE_NAMES.includes(e.kind))
  const sum = em.reduce((a, e) => a + (e.rate ?? 1), 0)
  return em.map((e) => ({ e, kind: PARTICLE_NAMES.indexOf(e.kind), n: Math.floor((budget * (e.rate ?? 1)) / sum) }))
}

export function createParticles(ctx, { microTex }) {
  const budget = TIER_CAPS[ctx.tier ?? 1].particles
  const secU = { value: 0 }
  const win0 = { value: new Vector3(0, 0, 5) }
  const win1 = { value: new Vector3(0, 0, 0) }
  // two materials, ONE program (same source and cache key; only the uPMag value differs): main pool + magnifier pool
  const makeMaterial = (mag) => {
    const m = new ShaderMaterial({
      name: 'sdm-particles',
      uniforms: { ...ctx.uniforms, uSdmZoneTex: { value: microTex.tex }, uPartSec: secU, uPWin0: win0, uPWin1: win1, uPMag: { value: mag } },
      vertexShader: [...CORE_CHUNKS, 'uniform highp sampler2D uSdmZoneTex;', MICRO_GLSL, '#include <common>', '#include <clipping_planes_pars_vertex>', VS].join('\n'),
      fragmentShader: [...CORE_CHUNKS.slice(0, 2), CORE_CHUNKS[6], '#include <common>', '#include <clipping_planes_pars_fragment>', FS].join('\n'),
      clipping: true,
      side: DoubleSide,
    })
    m.clippingPlanes = ctx.clipPlanes ?? null
    m.customProgramCacheKey = () => 'sdm-particles|v1'
    ctx.lod.register(m, null)
    return m
  }
  const material = makeMaterial(0)
  const materialMag = makeMaterial(1)
  const geo = mergeVertices(new OctahedronGeometry(1, 0).deleteAttribute('uv'))
  geo.computeVertexNormals()
  const group = new Group()
  group.name = 'micro-particles'
  ctx.scene.add(group)
  const pools = new Map() // kind index -> { mesh, attrs, cap }
  let total = 0

  function pool(k, need) {
    let p = pools.get(k)
    if (p && p.cap >= need) return p
    const cap = Math.max(64, need, p ? p.cap * 2 : 0)
    if (p) {
      group.remove(p.mesh, p.meshMag)
      p.mesh.geometry.dispose()
      p.mesh.dispose()
      p.meshMag.dispose()
    }
    const g = geo.clone()
    const attrs = {}
    for (const n of ['aP', 'aA', 'aB', 'aK']) {
      const a = new InstancedBufferAttribute(new Float32Array(cap * 4), 4)
      a.setUsage(DynamicDrawUsage)
      g.setAttribute(n, a)
      attrs[n] = a
    }
    const mesh = new InstancedMesh(g, material, cap)
    mesh.frustumCulled = false
    mesh.layers.set(LOD.L0)
    mesh.count = 0
    mesh.name = `micro-particles:${PARTICLE_NAMES[k]}`
    // magnifier-only twin over the same attributes (symbolic markers of the inset window)
    const meshMag = new InstancedMesh(g, materialMag, cap)
    meshMag.frustumCulled = false
    meshMag.layers.set(LOD.MAGNIFIER)
    meshMag.count = 0
    meshMag.name = `micro-particles-mag:${PARTICLE_NAMES[k]}`
    group.add(mesh, meshMag)
    p = { mesh, meshMag, attrs, cap }
    pools.set(k, p)
    return p
  }
  pool(0, 64) // one pool from boot: the warm-up compiles the particle program

  function regionParams(e, state) {
    const r = e.region ?? { kind: 'surface' }
    const zoneRow = (id) => Math.max(0, state.zones.findIndex((z) => z.id === id))
    switch (r.kind) {
      case 'box': return [REGION.box, 0, [...r.min, 0], [...r.max, 0]]
      case 'follicle': {
        const f = getLayout().follicles.find((q) => q.id === r.id) ?? getLayout().follicles[0]
        return [REGION.follicle, 0, [...f.orifice, 0], [...f.axisDir, 0]]
      }
      case 'wound': {
        const w = state.wound
        if (!w) return null
        return [REGION.wound, 0, [w.a[0], w.a[1], w.widthMm + w.gapeMm * 0.5, Math.min(w.depthMm, 1.5)], [w.b[0], w.b[1], 0, 0]]
      }
      case 'vessel': {
        const t = ctx.viewports?.main?.target ?? [0, 0, 0]
        return [REGION.vessel, 0, [t[0], t[1], 0, 0], [0, 0, 0, 0]]
      }
      default: return [REGION.surface, zoneRow(r.zone ?? e.zone ?? 'Z0'), [0, 0, 0, 0], [0, 0, 0, 0]]
    }
  }

  let lastSig = ''
  function update(state) {
    const sec = state.clock?.sec ?? 0
    secU.value = sec
    const alloc = allocateParticles(state.particles, sec, budget)
    const em = alloc.map((a) => a.e)
    // the allocation (and the attribute upload) only changes with the active emitter set; motion is in the shader
    const sig = JSON.stringify([em, state.wound, state.zones.map((z) => z.id), ctx.viewports?.main?.target?.map((v) => Math.round(v * 20))])
    if (sig === lastSig) return
    lastSig = sig
    const perKind = new Map()
    for (const { e, kind: k, n } of alloc) {
      if (n <= 0) continue
      const rp = regionParams(e, state)
      if (!rp) continue
      if (!perKind.has(k)) perKind.set(k, [])
      perKind.get(k).push({ e, n, rp })
    }
    total = 0
    for (const [k, p] of pools) if (!perKind.has(k)) p.mesh.count = p.meshMag.count = 0
    for (const [k, list] of perKind) {
      const need = list.reduce((a, x) => a + x.n, 0)
      const p = pool(k, need)
      let j = 0
      for (const { e, n, rp } of list) {
        for (let i = 0; i < n; i++, j++) {
          p.attrs.aP.array.set([i, (e.seed ?? 1) >>> 0, rp[0], rp[1]], j * 4)
          p.attrs.aA.array.set(rp[2], j * 4)
          p.attrs.aB.array.set(rp[3], j * 4)
          p.attrs.aK.array.set([k, e.from ?? 0, e.to ?? 1e12, n], j * 4)
        }
      }
      for (const a of Object.values(p.attrs)) {
        a.addUpdateRange(0, need * 4)
        a.needsUpdate = true
      }
      p.mesh.count = p.meshMag.count = need
      total += need
    }
  }

  const setWin = (u, vp) => {
    if (!vp || !vp.active) return u.value.set(0, 0, 0)
    u.value.set(vp.target[0], vp.target[1], Math.min(5, Math.max(0.03, 0.8 * vp.H)))
  }
  return {
    update,
    frame() {
      setWin(win0, ctx.viewports?.main)
      if (win0.value.z === 0) win0.value.set(0, 0, 5)
      setWin(win1, ctx.viewports?.magnifier)
    },
    count: () => total,
    budget,
    material,
  }
}

