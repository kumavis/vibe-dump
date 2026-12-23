// src/anatomy/pilo/hair-shaft.js — WP3. The 30 hair shafts (SPEC §2.3, §2.10, §1.2, §5.7): one continuous tube
// per hair from its root in the follicle (anagen: the keratogenous zone above the pigmented matrix cap; catagen /
// telogen: the white club) up the canal along the follicle axis (35 deg) and out of the orifice at the emergence
// angle (25 deg), curving gently back toward the skin, lying along the local hair-lay field (proximal with an
// ulnar slant, §1.5). TRUE size: 45 um terminal / 20 um vellus (area-equivalent diameter of a 1.25 oval), true
// length (layout shaftLengthMm, 7-14 mm terminal, 1-2 mm vellus), natural tip tapering over the last 2 mm to < 5 um;
// shaved hairs end bluntly at `hair.cutAtMm` with the same diameter and colour. Visibility at block scale comes only
// from the §1.2 minimum-coverage rule (in the shader) and the fibre shading, never from width or a darker albedo.

import { BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute, ShaderMaterial, UniformsLib, UniformsUtils, FrontSide, Vector4 } from 'three'
import { val } from '../../data/anatomy.js'
import { surfaceHeight } from '../../core/layers.js'
import { LIVING, linearRgb } from '../../data/palette.js'
import { STYLE } from '../../data/style.js'
import { LINE_UNIFORMS } from '../../core/lod.js'
import { D, rand01, v3, clubTopT } from './follicle.js'
import { HAIR_VERT, HAIR_FRAG, HAIR_DEPTH_FRAG } from './glsl/hair.glsl.js'

const UM = 0.001
const DEG = Math.PI / 180
/** Above this height (mm, over the mean skin plane) a shaft cannot touch the relief (its crests stay below ~0.01 mm). */
const REST_TEST_Z = 0.08

export const SHAFT = Object.freeze({
  tipTaper: val('tipTaperMm'), // 2 mm
  ovality: val('shaftOvality'), // 1.25
  tipDiameterMm: 0.004, // "tapers to < 5 um" (§2.3 tipTaperMm note): natural tip 4 um
  transitionMm: 0.06, // the shaft turns from the 35 deg canal to the 25 deg emergence over the top of the canal
  // "shaft leaves surface at 25 deg then curves toward skin" (§2.3); "body hair lies close to the skin", "long arm
  // hairs bend back to lie nearly flat" (hair-pilosebaceous §2). Per hair: the shaft bends toward the skin at kappa
  // until it runs level (2.9-4.2 mm out, 0.65-0.9 mm above the skin), then droops under its own weight toward a
  // gentle downward slope (gravity), so the distal half lies within ~0.2-0.8 mm of the skin and the longest hairs
  // come to rest on it (QC A6; design within the research ranges, never a thickening)
  curvatureDegPerMm: [6.05, 8.5],
  droopDeg: [3, 6], // asymptotic downward slope of the distal shaft (per hair), reached ~1-2 mm past the crest
  restClearanceMm: 0.002, // a hair that reaches the skin rests on the relief crests (centre = crest + r + 2 um)
  bridgeMm: 0.2, // a 45 um shaft is stiff over a few tenths of a mm: it bridges furrows, resting on the crests
  curlDegPerMm: 0.7, // lateral wander, keeps each hair within 10 deg of the lay field (WP3 acceptance 2)
  tipFadeMm: 1.0, // alpha taper over the last mm of an uncut tip (palette hairTip note "last 1-2 mm")
})

/**
 * shaftModel(f, m) -> { L, r0, taper, root, pts: Float64Array xyz at ds, ds, s0 (s of pts[0]), pointAt(s),
 * tangentAt(s), radiusAt(s) }. s = mm along the hair from the orifice (negative inside the canal). Pure.
 */
export function shaftModel(f, m) {
  const L = f.shaftLengthMm
  const r0 = (f.shaftUm * UM) / 2
  const taper = f.terminal ? SHAFT.tipTaper : Math.min(SHAFT.tipTaper, 0.5 * L)
  const rTip = SHAFT.tipDiameterMm / 2
  const [k0, k1] = SHAFT.curvatureDegPerMm
  const kappa = (k0 + (k1 - k0) * rand01(f.seed, 1)) * DEG
  const [dr0, dr1] = SHAFT.droopDeg
  const droop = (dr0 + (dr1 - dr0) * rand01(f.seed, 3)) * DEG
  const curl = (2 * rand01(f.seed, 2) - 1) * SHAFT.curlDegPerMm * DEG
  const tilt = f.tiltDeg * DEG
  const emerge = D.emergenceDeg * DEG
  const psi0 = Math.atan2(f.layDir[1], f.layDir[0])
  const TR = SHAFT.transitionMm
  const root = m.tRoot // axis parameter of the shaft's lower end (anagen: above the matrix cap; else the club)
  const sCrest = TR + emerge / kappa // the shaft runs level here
  const elev = (s) => {
    // Follow the canal all the way out of the depression before bending
    // over its lip. Keep the distal arc unchanged.
    if (s <= 0) return tilt
    if (s < 2 * TR) {
      const x = s / (2 * TR)
      return tilt + (emerge - kappa * (s - TR) - tilt) * x * x * (3 - 2 * x)
    }
    if (s <= sCrest) return emerge - kappa * (s - TR)
    // past the crest the bending eases into the droop slope (elevation and curvature continuous at the crest)
    return -droop * (1 - Math.exp(-(s - sCrest) * (kappa / droop)))
  }
  // Vary the bend plane slowly along each shaft. Integrating a unit tangent
  // keeps arc length, the root axis and the skin-rest constraint intact.
  // Two broad bends give the distal strand a slight change in curvature.
  const sweep = (3 + 6 * rand01(f.seed, 11)) * DEG
  const phase = 2 * Math.PI * rand01(f.seed, 12)
  const freq = (0.62 + 0.51 * rand01(f.seed, 13)) * (f.terminal ? 1 : 2)
  const head = (s) => {
    if (s <= 0) return psi0
    const t = Math.min(1, s / (f.terminal ? 1.7 : 0.75))
    const bend = Math.sin(phase + freq * s) + 0.28 * Math.sin(2.1 * freq * s - phase)
    return psi0 + curl * s + sweep * t * t * (3 - 2 * t) * bend
  }
  const dir = (s) => {
    const a = elev(s)
    const p = head(s)
    return [Math.cos(a) * Math.cos(p), Math.cos(a) * Math.sin(p), Math.sin(a)]
  }
  const radiusAt = (s) => {
    if (s < 0) {
      // anagen root: the shaft fills out over the keratogenous zone (one bulb radius above the matrix cap)
      if (m.phase === 'anagen') {
        const x = Math.min(1, Math.max(0, (s + root) / (m.bulbR * 1.2)))
        return r0 * (0.55 + 0.45 * x * x * (3 - 2 * x))
      }
      return r0
    }
    if (s <= L - taper) return r0
    const x = Math.min(1, Math.max(0, (L - s) / taper))
    return rTip + (r0 - rTip) * Math.pow(x, 0.9)
  }
  const ds = 0.005
  const nDown = Math.ceil(root / ds)
  const nUp = Math.ceil(L / ds)
  const n = nDown + nUp + 1
  const pts = new Float64Array(n * 3)
  const o = f.orifice
  pts.set(o, nDown * 3)
  // a hair that reaches the skin rests on it: never below the baseline relief crests within +/- bridgeMm along its
  // horizontal run (a stiff shaft bridges the furrows) plus its own radius (radius at the station, see radiusAt)
  const cl = (v) => Math.max(-5, Math.min(5, v))
  const B = SHAFT.bridgeMm
  const restZ = (x, y, hx, hy, s) => {
    let top = -Infinity
    for (const k of [-1, -0.5, 0, 0.5, 1]) top = Math.max(top, surfaceHeight(cl(x + hx * B * k), cl(y + hy * B * k)))
    return top + SHAFT.restClearanceMm + radiusAt(s)
  }
  let rested = 0
  for (let i = 1; i <= nUp; i++) {
    const s = (i - 0.5) * ds
    const d = dir(s)
    const k = (nDown + i) * 3
    pts[k] = pts[k - 3] + d[0] * ds
    pts[k + 1] = pts[k - 2] + d[1] * ds
    pts[k + 2] = pts[k - 1] + d[2] * ds
    // (the relief never rises more than a few um above the mean plane: only a hair near it needs the test)
    if (s > 0.3 && pts[k + 2] < REST_TEST_Z) {
      const hl = Math.hypot(d[0], d[1]) || 1
      const zr = restZ(pts[k], pts[k + 1], d[0] / hl, d[1] / hl, i * ds)
      if (pts[k + 2] < zr) {
        // keep the step length ds (true hair length) while following the crests
        const dz = zr - pts[k - 1]
        const hor = Math.sqrt(Math.max(0, ds * ds - dz * dz)) / ((hl * ds) || 1)
        pts[k] = pts[k - 3] + d[0] * ds * hor
        pts[k + 1] = pts[k - 2] + d[1] * ds * hor
        pts[k + 2] = zr
        rested++
      }
    }
  }
  for (let i = 1; i <= nDown; i++) {
    const d = dir(-(i - 0.5) * ds)
    const k = (nDown - i) * 3
    pts[k] = pts[k + 3] - d[0] * ds
    pts[k + 1] = pts[k + 4] - d[1] * ds
    pts[k + 2] = pts[k + 5] - d[2] * ds
  }
  const s0 = -nDown * ds
  const pointAt = (s) => {
    const x = Math.min(n - 1, Math.max(0, (s - s0) / ds))
    const i = Math.min(n - 2, Math.floor(x))
    const t = x - i
    return [0, 1, 2].map((q) => pts[i * 3 + q] + (pts[(i + 1) * 3 + q] - pts[i * 3 + q]) * t)
  }
  const tangentAt = (s) => v3.norm(v3.sub(pointAt(s + ds), pointAt(s - ds)))
  return { f, L, r0, taper, rTip, root, kappaDegPerMm: kappa / DEG, droopDeg: droop / DEG, crestMm: sCrest, restedMm: rested * ds, clubS: m.phase === 'anagen' ? null : -clubTopT(m), curlDegPerMm: curl / DEG, pts, ds, s0, pointAt, tangentAt, radiusAt }
}

/** Ring stations (s values) of one hair, uncut or cut at `cut` mm above the orifice. */
export function shaftStations(sm, cut = null) {
  const end = cut === null ? sm.L : Math.min(sm.L, Math.max(0, cut))
  const out = []
  const push = (s) => {
    if (!out.length || s > out[out.length - 1] + 1e-6) out.push(s)
  }
  // Give the bending portion finer spacing than the straight canal needs.
  const step = sm.f.terminal ? 0.18 : 0.1
  const stepTaper = sm.f.terminal ? 0.1 : 0.05
  for (let s = -sm.root; s < 0; s += s < -sm.root + 0.12 ? 0.04 : 0.1) push(s)
  push(0)
  for (const s of [0.03, 0.08, 0.15]) if (s < end) push(s)
  for (let s = 0.25; s < end; s += s > sm.L - sm.taper - 0.1 ? stepTaper : step) push(s)
  push(end)
  // catagen / telogen: a sharp boundary between the brown shaft and its white, unpigmented club end (QC A16)
  if (sm.clubS !== null && sm.clubS !== undefined && sm.clubS > -sm.root) {
    for (const q of [sm.clubS - 0.004, sm.clubS + 0.004]) if (q > -sm.root && q < 0 && !out.some((v) => Math.abs(v - q) < 1e-6)) out.push(q)
    out.sort((a, b) => a - b)
  }
  return out
}

/** Unpigmented-club weight at s (1 = white club keratin, 0 = pigmented shaft). */
export const clubWeight = (sm, s) => (sm.clubS === null || sm.clubS === undefined ? 0 : s <= sm.clubS - 0.004 ? 1 : s >= sm.clubS + 0.004 ? 0 : (sm.clubS + 0.004 - s) / 0.008)

/**
 * buildShaftGeometry(shafts, cuts) -> BufferGeometry of all 30 hairs (one draw call). `cuts[i]` null or mm.
 * Attributes: position, normal, aTangent, aLineCenter, aHair (s, index, u, mmToTip), aHairB (kind, radius, phi),
 * aHairClub (1 on the white, unpigmented club end of a catagen / telogen shaft).
 */
export function buildShaftGeometry(shafts, cuts = []) {
  const P = []
  const Nn = []
  const Tg = []
  const C = []
  const H = []
  const HB = []
  const CW = []
  const I = []
  const sqo = Math.sqrt(SHAFT.ovality)
  const vert = (p, nrm, t, c, s, idx, u, dTip, kind, r, phi) => {
    P.push(p[0], p[1], p[2])
    Nn.push(nrm[0], nrm[1], nrm[2])
    Tg.push(t[0], t[1], t[2])
    C.push(c[0], c[1], c[2])
    H.push(s, idx, u, dTip)
    HB.push(kind, r, phi)
    CW.push(curSm ? clubWeight(curSm, s) : 0)
    return P.length / 3 - 1
  }
  let curSm = null
  shafts.forEach((sm, idx) => {
    curSm = sm
    const cut = cuts[idx] ?? null
    const st = shaftStations(sm, cut)
    const seg = sm.f.terminal ? 6 : 4
    const kind = sm.f.terminal ? 0 : 1
    const rings = []
    for (const s of st) {
      const c = sm.pointAt(s)
      const t = sm.tangentAt(s)
      let e1 = v3.cross(t, [0, 0, 1])
      e1 = v3.len(e1) < 1e-6 ? [1, 0, 0] : v3.norm(e1)
      const e2 = v3.norm(v3.cross(e1, t))
      const r = sm.radiusAt(s)
      // major semi-axis side to side, minor up / down, area-equivalent radius r; the polygon is scaled so that its
      // mean caliper width (perimeter / pi) equals the true oval's: on screen the shaft is its true width on average
      const kN = Math.PI / (seg * Math.sin(Math.PI / seg))
      const ra = r * sqo * kN
      const rb = (r / sqo) * kN
      const start = P.length / 3
      for (let j = 0; j < seg; j++) {
        const ph = (j / seg) * 2 * Math.PI
        const cp = Math.cos(ph)
        const sp = Math.sin(ph)
        const p = [c[0] + e1[0] * ra * cp + e2[0] * rb * sp, c[1] + e1[1] * ra * cp + e2[1] * rb * sp, c[2] + e1[2] * ra * cp + e2[2] * rb * sp]
        const nrm = v3.norm([e1[0] * cp / ra + e2[0] * sp / rb, e1[1] * cp / ra + e2[1] * sp / rb, e1[2] * cp / ra + e2[2] * sp / rb])
        vert(p, nrm, t, c, s, idx, s / sm.L, sm.L - s, kind, r, ph)
      }
      rings.push({ start, c, t, r, s })
    }
    for (let i = 0; i + 1 < rings.length; i++) {
      const a = rings[i].start
      const b = rings[i + 1].start
      for (let j = 0; j < seg; j++) {
        const j1 = (j + 1) % seg
        I.push(a + j, b + j, a + j1, a + j1, b + j, b + j1)
      }
    }
    // flat caps: root (inside the follicle) and the end (blunt when cut, a 4 um point when natural)
    for (const [ring, sgn] of [[rings[0], -1], [rings[rings.length - 1], 1]]) {
      const nrm = v3.scale(ring.t, sgn)
      const base = P.length / 3
      for (let j = 0; j < seg; j++) {
        const q = ring.start + j
        vert([P[q * 3], P[q * 3 + 1], P[q * 3 + 2]], nrm, ring.t, ring.c, ring.s, idx, ring.s / sm.L, sm.L - ring.s, kind, ring.r, (j / seg) * 2 * Math.PI)
      }
      const ci = vert(ring.c, nrm, ring.t, ring.c, ring.s, idx, ring.s / sm.L, sm.L - ring.s, kind, ring.r, 0)
      for (let j = 0; j < seg; j++) {
        const j1 = (j + 1) % seg
        // ring e1 cos + e2 sin with e2 = e1 x t runs clockwise seen from +t: reverse for an outward (+t) end cap
        if (sgn > 0) I.push(ci, base + j1, base + j)
        else I.push(ci, base + j, base + j1)
      }
    }
  })
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(P, 3))
  g.setAttribute('normal', new Float32BufferAttribute(Nn, 3))
  g.setAttribute('aTangent', new Float32BufferAttribute(Tg, 3))
  g.setAttribute('aLineCenter', new Float32BufferAttribute(C, 3))
  g.setAttribute('aHair', new Float32BufferAttribute(H, 4))
  g.setAttribute('aHairB', new Float32BufferAttribute(HB, 3))
  g.setAttribute('aHairClub', new Float32BufferAttribute(CW, 1))
  g.setIndex(new Uint32BufferAttribute(I, 1))
  g.computeBoundingSphere()
  return g
}

// ---------------------------------------------------------------------------------------------
// Materials

/** The palette colours the hair shader uses, as linear RGB (acceptance 5: equal to the palette, never darkened). */
export function hairColours() {
  const va = LIVING.hairVellus.alpha // [0.35, 0.5]
  return {
    uHairRoot: linearRgb('hairRoot'),
    uHairMid: linearRgb('hairMid'),
    uHairTip: linearRgb('hairTip'),
    uHairVellus: linearRgb('hairVellus'),
    uHairClub: linearRgb('hairClub'),
    uHairGlint: linearRgb('hairGlint'),
    uHairTrt: linearRgb('hairGlintTrt'),
    uHairPheo: linearRgb('melanosomePheo'),
    vellusAlpha: (va[0] + va[1]) / 2,
  }
}

/** createHairMaterials(shared) -> { material, depth }. `shared` holds the pose uniforms (same objects everywhere). */
export function createHairMaterials(shared) {
  const c = hairColours()
  const H = STYLE.hair
  const own = {
    uHairRoot: { value: c.uHairRoot },
    uHairMid: { value: c.uHairMid },
    uHairTip: { value: c.uHairTip },
    uHairVellus: { value: c.uHairVellus },
    uHairClub: { value: c.uHairClub },
    uHairGlint: { value: c.uHairGlint },
    uHairTrt: { value: c.uHairTrt },
    uHairPheo: { value: c.uHairPheo },
    // vellus alpha (palette 0.35-0.5), alpha at the very tip of the last-mm taper (design)
    uHairAlpha: { value: [c.vellusAlpha, 0.55] },
    // roughness, R shift, TRT shift, back-scatter (STYLE.hair, Fable-tunable)
    uHairShade: { value: new Vector4(H.roughness, H.shiftR, H.shiftTrt, H.backscatter) },
    // TRT strength, R strength, diffuse wrap, ambient (design; the RoomEnvironment does not reach a ShaderMaterial)
    uHairShade2: { value: new Vector4(H.trtStrength, H.rStrength, H.diffuseWrap, H.ambient) },
    uHairShade3: { value: new Vector4(H.edgeGlow, H.coreShade, H.shadeFloor, H.diffuse) },
    uSdpTipFade: { value: SHAFT.tipFadeMm },
    uMmPerPx: shared.uMmPerPx,
    uSdpBreeze: shared.uSdpBreeze, uSdpViewportPx: LINE_UNIFORMS.uSdViewportPx,
    uSdpMicro: shared.uSdpMicro,
    uSdpFolA: shared.uSdpFolA,
    uSdpFolB: shared.uSdpFolB,
    uSdpFolC: shared.uSdpFolC,
    uSdpStack: shared.uSdpStack,
  }
  const material = new ShaderMaterial({
    name: 'sdp-hair',
    uniforms: { ...UniformsUtils.merge([UniformsLib.lights]), ...own },
    vertexShader: HAIR_VERT,
    fragmentShader: HAIR_FRAG,
    lights: true,
    transparent: true,
    depthWrite: true,
    side: FrontSide,
  })
  const depth = new ShaderMaterial({
    name: 'sdp-hair-depth',
    uniforms: {
      uSdpBreeze: shared.uSdpBreeze, uSdpViewportPx: LINE_UNIFORMS.uSdViewportPx, uSdpMicro: shared.uSdpMicro,
      uSdpFolA: shared.uSdpFolA, uSdpFolB: shared.uSdpFolB, uSdpFolC: shared.uSdpFolC, uSdpStack: shared.uSdpStack,
    },
    vertexShader: HAIR_VERT,
    fragmentShader: HAIR_DEPTH_FRAG,
  })
  return { material, depth }
}
