// src/anatomy/pilo/follicle.js — WP3. Pilosebaceous geometry model (SPEC §2.3, §2.10, §6 WP3) and the follicle
// meshes: sheaths per cycle phase, infundibulum, bulge, anagen bulb with pigmented matrix cap and dermal papilla,
// telogen club sac + secondary germ, catagen epithelial cord with its thickened glassy membrane.
//
// Everything is placed from ctx.layout (core/layout.js); nothing is re-placed here (§2.10). All sizes are TRUE
// sizes in mm (world unit), read with val() (§2). The model functions are pure and Node-importable, so
// tools/check-wp3.mjs measures exactly what the browser draws.
//
// Follicle frame (mm): o = orifice; a = axis (unit, pointing down into the skin, toward -layDir, §1.5);
// n = unit normal of the axis in the vertical lay plane on the OBTUSE-angle side (it has a +layDir component and
// points down: the downstream side where the sebaceous gland and the APM lie, §2.3); b = a x n.
// A point is axis(t) + n * dn + b * db, t = mm along the axis from the orifice.
//
// Geometry carries per-vertex `aSdp = (follicleIndex, rigidWeight, flag, haloWeight)` and `aLineCenter`; the vertex
// shader (glsl/hair.glsl.js PILO_POSE_GLSL) applies the goosebump rotation about the orifice, the papule lift and
// the per-follicle visibility/contents uniforms, so a state change never rebuilds geometry (§5.2).

import { BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute } from 'three'
import { val, DERIVED } from '../../data/anatomy.js'
import { LIVING, HE, hexToRgb, srgbToLinear } from '../../data/palette.js'
import { hash32 } from '../../core/rng.js'

const UM = 0.001
const DEG = Math.PI / 180
const SALT_PILO = 0x9e3779b1 // WP3 design salt for per-follicle jitter (lobule placement, ending phases)

// ---------------------------------------------------------------------------------------------
// Dimensions (mm), all from §2 via val()

export const D = Object.freeze({
  tiltDeg: val('follicleTiltDeg'), // 35
  emergenceDeg: val('emergenceAngleDeg'), // 25
  infundibulum: val('infundibulumLengthUm') * UM, // 0.25 along the axis (orifice -> sebaceous duct)
  isthmus: val('isthmusLengthUm') * UM, // 0.20 (duct -> bulge)
  bulge: val('bulgeAlongAxisUm') * UM, // 0.45 along the axis (APM insertion)
  orificeR: (val('orificeUm') * UM) / 2, // 0.04
  orsEdgeR: (val('follicleOuterUm') * UM) / 2, // 0.07 (outer root sheath edge)
  cts: val('ctsUm') * UM, // 0.01 connective tissue sheath incl. glassy membrane
  ors: val('orsUm') * UM, // 0.03
  companion: val('companionLayerUm') * UM, // 0.004
  irs: val('irsUm') * UM, // 0.015
  bulbR: (val('bulbDiameterUm') * UM) / 2, // 0.085
  papillaW: val('hairPapillaUm')[0] * UM, // 0.07
  papillaH: val('hairPapillaUm')[1] * UM, // 0.11
  clubDepth: val('telogenClubDepthMm'), // 0.30 vertical
  telogenLen: val('telogenFollicleLengthMm'), // 0.7
  ductLen: val('sebaceousDuctUm') * UM, // 0.08
  sebSize: val('sebaceousSizeUm').map((v) => v * UM), // [0.22, 0.14]
  sebLobules: val('sebaceousLobules'), // 3
  apmLen: val('apmLengthMm'), // 0.6
  apmW: val('apmWidthUm').map((v) => v * UM), // [0.05, 0.02] base -> top
  apmShortening: val('apmShortening'), // 0.25
  palisadeN: val('palisadeEndingsPerFollicle'), // 20
  nerveFibre: val('ienfDiameterUm') * UM, // 0.0005 (axon terminal diameter; drawn by the min-coverage rule)
  skin: DERIVED.skinTotalMm, // 1.275
  epidermis: val('epidermisTotalUm') * UM, // 0.075
  papBot: DERIVED.papillaryReticularMm, // 0.225
  papillaTip: DERIVED.papillaTipDepthUm * UM, // 0.055
  reteTip: DERIVED.reteTipDepthUm * UM, // 0.095
})

/** Vellus values that §2.3 gives only in the notes column (SPEC-ERRATA WP3-1). */
export const VELLUS = Object.freeze({
  orsEdgeR: (70 * UM) / 2, // §2.3 follicleOuterUm note "terminal; vellus 70 (L)"
  sebSize: Object.freeze([120 * UM, 80 * UM]), // §2.3 sebaceousSizeUm note "vellus [120, 80] (L)"
  sebLobules: 2, // §2.3 sebaceousLobules note "vellus 2"
  apmLen: 0.35, // §2.3 apmLengthMm note "vellus 0.35 (L)"
  apmWBase: 25 * UM, // §2.3 apmWidthUm note "vellus 25"
})
/** Radial scale of every vellus follicle compartment (D: 70 / 140 um, §2.3 notes). */
export const VELLUS_SCALE = VELLUS.orsEdgeR / D.orsEdgeR

// Design constants (no §2 value exists; SPEC-ERRATA WP3-2). Shapes only, never a thickening of a §2 size.
export const DESIGN = Object.freeze({
  clubWidthFactor: 1.5, // hair-pilosebaceous §6: club ~1.5 x shaft width
  germDiameter: 0.05, // hair-pilosebaceous §6: secondary germ ~50 um
  catagenClubAt: 0.6, // forming club at 60 % of the catagen follicle length (mid-regression)
  catagenCordFraction: 0.5, // epithelial strand radius / ORS edge radius
  glassyThickening: 2, // catagen glassy membrane: CTS x 2, corrugated (hair-pilosebaceous §3)
  matrixCapUm: 15, // melanogenic zone over the DP apex: one row of melanocytes + precortex (~1-2 cells)
  irsTopInIsthmus: 0.5, // IRS breaks down halfway down the isthmus (absent in the infundibulum, §2.3)
  bulgeOrsExtraUm: 10, // ORS thickest at the bulge (still inside the 15-50 um ORS range)
  apmInsertionDepthMm: 0.11, // upper APM insertion below the local surface: papillary dermis (0.075-0.225)
  apmInsertionDepthMaxMm: 0.215, // deepest insertion tried (still papillary dermis) when a short vellus APM needs it
  palisadeRadiusFrac: 0.5, // endings run inside the CTS, at half its thickness
  // catagen / telogen: melanogenesis has stopped, so the lowest part of the shaft above the club bulb is unpigmented
  // keratin ("club root white and unpigmented", hair-pilosebaceous §6/§7): drawn white over 0.12 mm (QC A16, design)
  clubUnpigmentedMm: 0.12,
})

// ---------------------------------------------------------------------------------------------
// small vector helpers (arrays, no allocation-sensitive paths here: build time only)

export const v3 = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  scale: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: (a) => Math.hypot(a[0], a[1], a[2]),
  norm: (a) => {
    const l = Math.hypot(a[0], a[1], a[2]) || 1
    return [a[0] / l, a[1] / l, a[2] / l]
  },
  mad: (a, b, s) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s],
  lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
  dist: (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]),
}

const smooth = (e0, e1, x) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)))
  return t * t * (3 - 2 * t)
}
export const rand01 = (seed, k) => (hash32(seed >>> 0, k, SALT_PILO) >>> 8) / 16777216

/** Phase of a layout role. */
export const phaseOf = (role) => (role.startsWith('anagen') ? 'anagen' : role.startsWith('catagen') ? 'catagen' : 'telogen')

// ---------------------------------------------------------------------------------------------
// The follicle model

/**
 * follicleModel(f) -> the geometric description of one pilosebaceous unit (layout follicle `f`), at rest (apm 0).
 * Landmarks are axis parameters t (mm along the axis from the orifice); radii in mm.
 */
export function follicleModel(f) {
  const vellus = !f.terminal
  const k = vellus ? VELLUS_SCALE : 1
  const phase = phaseOf(f.role)
  const T = f.tiltDeg * DEG
  const sT = Math.sin(T)
  const [lx, ly] = f.layDir
  const a = [...f.axisDir]
  const n = [sT * lx, sT * ly, -Math.cos(T)] // obtuse (downstream) side, perpendicular to a
  const b = v3.cross(a, n)
  const len = f.lengthMm
  const shaftR = (f.shaftUm * UM) / 2
  const orsR = D.orsEdgeR * k
  const cts = D.cts * k
  const m = {
    f, id: f.id, index: f.index, role: f.role, phase, vellus, terminal: f.terminal, k,
    o: [...f.orifice], a, n, b, lay: [lx, ly], len, sinTilt: sT,
    shaftR, orsR, cts, lumenR0: D.orificeR * k,
    tDuct: D.infundibulum, tBulge: D.bulge, tIsthmusMid: D.infundibulum + D.isthmus / 2,
    irs: D.irs * k, companion: D.companion * Math.max(k, 0.75),
  }
  m.lumenAt = (t) => {
    // infundibular canal: the 80 um orifice narrows to the shaft (+ a sebum film) at the duct level
    const s = smooth(0, m.tDuct, t)
    return m.lumenR0 + (shaftR * 1.12 - m.lumenR0) * s
  }
  if (phase === 'anagen') {
    m.tBulb = len // bulb centre: 2.3 sin 35 = 1.32 mm below the orifice (§2.0); vellus 0.8 sin 35 = 0.46
    m.bulbR = D.bulbR * k
    m.papW = D.papillaW * k
    m.papH = D.papillaH * k
    m.tPap = m.tBulb + m.bulbR - m.papH / 2 // the DP enters the bulb from below: its base sits in the basal opening
    m.tPapApex = m.tPap - m.papH / 2
    m.capThick = DESIGN.matrixCapUm * UM * Math.max(k, 0.75)
    m.tRoot = m.tPapApex - m.capThick // keratogenous zone: the shaft starts above the pigmented cap
    m.tIrsBot = m.tBulb - m.bulbR * 0.4
    m.tIrsTop = m.tDuct + D.isthmus * DESIGN.irsTopInIsthmus
    m.tEnd = m.tBulb + m.bulbR
    m.dpR = m.papW / 2
  } else {
    m.clubR = shaftR * DESIGN.clubWidthFactor
    m.dpR = (D.papillaW * k) / 2 // condensed resting / rising papilla (anagen DP width as its diameter)
    if (phase === 'telogen') {
      // terminal: club at bulge level, 0.30 mm vertical (§2.3); vellus: the same fraction of its shorter follicle
      const tClubT = D.clubDepth / sT
      m.tClub = vellus ? (len * tClubT) / D.telogenLen : tClubT
      m.germR = (DESIGN.germDiameter / 2) * k
      // (LM) the germ starts at the club's lower pole (the club ellipsoid / section capsule reach 1.5 clubR below its
      // centre); at 0.8 clubR the sac had already narrowed to the germ around the club's lower half, which poked out
      m.tGermTop = m.tClub + m.clubR * 1.5
      // the resting papilla is the deepest part: its lower pole at the follicle length (base 0.40 / 0.26 mm, §2.3)
      m.tPap = len - m.dpR
      m.tGermBot = m.tPap - m.dpR * 0.6
      m.tEnd = len
    } else {
      m.tClub = len * DESIGN.catagenClubAt
      m.cordR = orsR * DESIGN.catagenCordFraction
      m.tCordTop = m.tClub + m.clubR
      m.tPap = len - m.dpR // the papilla has risen to the base of the regressing cord
      m.tCordBot = m.tPap - m.dpR * 0.6
      m.tEnd = m.tPap + m.dpR
    }
    m.tRoot = m.tClub // the shaft ends in the club
  }
  // the follicle ends in a sphere (anagen: the bulb; telogen / catagen: the papilla) wrapped by the CTS
  m.endC = phase === 'anagen' ? m.tBulb : m.tPap
  m.endR = phase === 'anagen' ? m.bulbR : m.dpR
  m.tShellEnd = m.endC + m.endR + cts
  m.axis = (t) => v3.mad(m.o, a, t)
  m.at = (t, dn = 0, db = 0) => [m.o[0] + a[0] * t + n[0] * dn + b[0] * db, m.o[1] + a[1] * t + n[1] * dn + b[1] * db, m.o[2] + a[2] * t + n[2] * dn + b[2] * db]
  m.orsAt = (t) => orsProfile(m, t)
  return m
}

/** Outer root sheath edge radius along the axis (mm), per cycle phase; 0 beyond the follicle end. */
function orsProfile(m, t) {
  if (t < 0 || t > m.tEnd) return 0
  const bulge = DESIGN.bulgeOrsExtraUm * UM * m.k * Math.exp(-(((t - m.tBulge) / 0.06) ** 2))
  if (m.phase === 'anagen') {
    if (t <= m.tBulb) return m.orsR + bulge + (m.bulbR - m.orsR) * smooth(m.tBulb - 2.2 * m.bulbR, m.tBulb, t)
    const d = t - m.tBulb
    return Math.sqrt(Math.max(0, m.bulbR * m.bulbR - d * d))
  }
  if (m.phase === 'telogen') {
    const sacR = m.clubR + 0.012 * m.k
    if (t <= m.tClub) return m.orsR + bulge + (sacR - m.orsR) * smooth(Math.max(0, m.tClub - 0.25), m.tClub, t)
    // the sac holds the whole club (its lower half included) and narrows to the germ below the club's pole
    if (t <= m.tGermBot) return sacR + (m.germR - sacR) * smooth(m.tClub + m.clubR, m.tGermTop + 0.02 * m.k, t)
    // the condensed papilla below the germ
    const d = t - m.tPap
    return Math.max(m.germR * smooth(m.tPap, m.tGermBot, t), Math.sqrt(Math.max(0, m.dpR * m.dpR - d * d)))
  }
  // catagen
  const sacR = m.clubR + 0.015 * m.k
  if (t <= m.tClub) return m.orsR + bulge + (sacR - m.orsR) * smooth(m.tClub - 0.3, m.tClub, t)
  if (t <= m.tCordBot) return sacR + (m.cordR - sacR) * smooth(m.tClub, m.tCordTop + 0.04, t)
  const d = t - m.tPap
  return Math.max(m.cordR * (1 - smooth(m.tCordBot, m.tPap, t)), Math.sqrt(Math.max(0, m.dpR * m.dpR - d * d)))
}

/** CTS (outer surface) radius: ORS edge + CTS, closed around the end (bulb or papilla) by the CTS-offset sphere;
 * the catagen glassy membrane is thickened and corrugated below the club. 0 beyond the shell end. */
export function shellRadius(m, t) {
  const r0 = m.orsAt(t)
  let r = 0
  if (r0 > 0) {
    if (m.phase === 'catagen' && t > m.tClub) {
      const corr = 1 + 0.35 * Math.sin(((t - m.tClub) * 2 * Math.PI) / 0.06)
      r = r0 + m.cts * DESIGN.glassyThickening * corr
    } else r = r0 + m.cts
  }
  if (t >= m.endC) {
    const d = t - m.endC
    const R = m.endR + m.cts
    r = Math.max(r, Math.sqrt(Math.max(0, R * R - d * d)))
  }
  return t > m.tShellEnd ? 0 : r
}

// ---------------------------------------------------------------------------------------------
// Colours (linear RGB for vertex colours; three's vertex colours are not colour-managed)

const lin = (hex) => hexToRgb(hex).map(srgbToLinear)
export const COL = Object.freeze({
  epithelium: lin(LIVING.viableEpidermis.hex), // ORS, matrix, germ, cord, duct (epithelium continuous with the epidermis)
  epitheliumAlpha: LIVING.viableEpidermis.alpha, // 0.5
  keratin: lin(LIVING.stratumCorneum.hex), // IRS, infundibular keratin, plug
  keratinAlpha: LIVING.stratumCorneum.alpha, // 0.3
  matrixCap: lin(LIVING.hairBulb.hex), // anagen matrix cap only
  papilla: lin(LIVING.hairPapilla.hex),
  club: lin(LIVING.hairClub.hex),
  sebaceous: lin(LIVING.sebaceousGland.hex),
  sebum: lin(LIVING.sebum.hex),
  sebumAlpha: LIVING.sebum.alpha,
  apm: lin(LIVING.arrectorPili.hex),
  nerve: lin(LIVING.nerve.hex),
  pus: lin(LIVING.pus.hex),
  erythema: lin(LIVING.erythemaTint.hex),
})
export const COL_HE = Object.freeze({
  epithelium: lin(HE.cytoplasm),
  keratin: lin(HE.stratumCorneum),
  matrixCap: lin(LIVING.hairBulb.hex), // melanin keeps its own brown in an H&E section
  papilla: lin(HE.collagen),
  club: lin(HE.stratumCorneum),
  sebaceous: lin(HE.fat), // lipid-laden sebocytes wash out pale in processing
  sebum: lin(HE.fat),
  apm: lin(HE.muscle),
  nerve: lin(HE.cytoplasm),
  pus: lin(HE.nuclei),
})

// ---------------------------------------------------------------------------------------------
// Geometry accumulator

/** Flags in aSdp.z (see PILO_POSE_GLSL): how the pose shader treats a vertex. */
export const FLAG = Object.freeze({ NORMAL: 0, APM: 1, PLUG: 2, PUS: 3 })

export class GeoAcc {
  constructor({ alpha = false } = {}) {
    this.alpha = alpha
    this.pos = []
    this.nrm = []
    this.ctr = []
    this.sdp = []
    this.col = []
    this.he = []
    this.idx = []
  }
  get count() {
    return this.pos.length / 3
  }
  vert(p, nrm, c, fol, w, flag, halo, col, colHE, alpha = 1) {
    this.pos.push(p[0], p[1], p[2])
    this.nrm.push(nrm[0], nrm[1], nrm[2])
    this.ctr.push(c[0], c[1], c[2])
    this.sdp.push(fol, w, flag, halo)
    if (this.alpha) this.col.push(col[0], col[1], col[2], alpha)
    else this.col.push(col[0], col[1], col[2])
    this.he.push(colHE[0], colHE[1], colHE[2])
    return this.count - 1
  }
  /** quad strip between ring i0 and ring i1, each `seg` vertices around (closed rings). Counter-clockwise (front)
   * faces point outward when ring i1 follows ring i0 along the direction d and the ring runs e(phi) with
   * de/dphi x d pointing outward (revolve, tube); `flip` for the opposite handedness (ellipsoid). */
  strip(i0, i1, seg, flip = false) {
    for (let j = 0; j < seg; j++) {
      const j1 = (j + 1) % seg
      if (flip) this.idx.push(i0 + j, i1 + j, i0 + j1, i0 + j1, i1 + j, i1 + j1)
      else this.idx.push(i0 + j, i0 + j1, i1 + j, i0 + j1, i1 + j1, i1 + j)
    }
  }
  /**
   * Surface of revolution about a follicle axis: `prof` = [[t, r], ...] (t ascending). Rings whose generator line
   * would rise above the orifice plane are pushed down along the axis to it (the canal opens IN the skin surface).
   * opts: { seg, fol, w = 1, flag, halo(t), col, he, alpha, clipTop = true, center: (t) => point on the axis }
   */
  revolve(m, prof, { seg = 12, fol, w = 1, flag = FLAG.NORMAL, halo = () => 0, col, he, alpha = 1, clipTop = true }) {
    const rings = []
    for (let i = 0; i < prof.length; i++) {
      const [t, r] = prof[i]
      const ip = prof[Math.max(0, i - 1)]
      const iq = prof[Math.min(prof.length - 1, i + 1)]
      const dr = iq[0] > ip[0] ? (iq[1] - ip[1]) / (iq[0] - ip[0]) : 0
      const start = this.count
      for (let j = 0; j < seg; j++) {
        const ph = (j / seg) * 2 * Math.PI
        const e = v3.add(v3.scale(m.n, Math.cos(ph)), v3.scale(m.b, Math.sin(ph)))
        // generator line must stay below the orifice plane: z(t) = o.z + a.z t + e.z r <= o.z
        const tMin = clipTop && e[2] > 0 ? (e[2] * r) / m.sinTilt : 0
        const te = Math.max(t, tMin)
        const c = m.axis(te)
        const p = v3.mad(c, e, r)
        const nn = v3.norm(v3.sub(e, v3.scale(m.a, dr)))
        this.vert(p, nn, c, fol, w, flag, halo(te), col, he, alpha)
      }
      rings.push(start)
    }
    for (let i = 0; i + 1 < rings.length; i++) this.strip(rings[i], rings[i + 1], seg)
  }
  /** ellipsoid centred at c with semi-axes along the orthonormal frame (e0, e1, e2) of lengths (r0, r1, r2). */
  ellipsoid(c, e0, e1, e2, r0, r1, r2, { seg = 10, rings = 6, fol, w = 1, flag = FLAG.NORMAL, halo = 0, col, he, alpha = 1 }) {
    const base = this.count
    for (let i = 0; i <= rings; i++) {
      const th = (i / rings) * Math.PI
      const ct = Math.cos(th)
      const st = Math.sin(th)
      for (let j = 0; j < seg; j++) {
        const ph = (j / seg) * 2 * Math.PI
        const cp = Math.cos(ph)
        const sp = Math.sin(ph)
        const p = [0, 1, 2].map((q) => c[q] + e0[q] * r0 * ct + e1[q] * r1 * st * cp + e2[q] * r2 * st * sp)
        const nn = v3.norm([0, 1, 2].map((q) => (e0[q] * ct) / r0 + (e1[q] * st * cp) / r1 + (e2[q] * st * sp) / r2))
        this.vert(p, nn, c, fol, w, flag, halo, col, he, alpha)
      }
    }
    for (let i = 0; i < rings; i++) this.strip(base + i * seg, base + (i + 1) * seg, seg, true)
  }
  /**
   * Tube along a polyline `pts` with per-point radius `radii` (parallel-transport frames), closed with flat caps.
   * opts.w may be a function of the point index (APM: rigid at the bulge, free at the insertion).
   */
  tube(pts, radii, { seg = 6, fol, w = 1, flag = FLAG.NORMAL, halo = 0, col, he, alpha = 1, caps = true }) {
    const N = pts.length
    const tang = pts.map((p, i) => v3.norm(v3.sub(pts[Math.min(N - 1, i + 1)], pts[Math.max(0, i - 1)])))
    let ref = Math.abs(tang[0][2]) < 0.9 ? [0, 0, 1] : [1, 0, 0]
    let u = v3.norm(v3.cross(tang[0], ref))
    const rings = []
    const wAt = typeof w === 'function' ? w : () => w
    for (let i = 0; i < N; i++) {
      if (i > 0) {
        // parallel transport: remove the component along the new tangent
        u = v3.norm(v3.sub(u, v3.scale(tang[i], v3.dot(u, tang[i]))))
      }
      const vv = v3.cross(tang[i], u)
      const start = this.count
      for (let j = 0; j < seg; j++) {
        const ph = (j / seg) * 2 * Math.PI
        const e = v3.add(v3.scale(u, Math.cos(ph)), v3.scale(vv, Math.sin(ph)))
        this.vert(v3.mad(pts[i], e, radii[i]), e, pts[i], fol, wAt(i), flag, halo, col, he, alpha)
      }
      rings.push(start)
    }
    for (let i = 0; i + 1 < N; i++) this.strip(rings[i], rings[i + 1], seg)
    if (caps) {
      for (const [ri, sgn, pi] of [[rings[0], -1, 0], [rings[N - 1], 1, N - 1]]) {
        const cIdx = this.vert(pts[pi], v3.scale(tang[pi], sgn), pts[pi], fol, wAt(pi), flag, halo, col, he, alpha)
        for (let j = 0; j < seg; j++) {
          const j1 = (j + 1) % seg
          if (sgn > 0) this.idx.push(cIdx, ri + j, ri + j1)
          else this.idx.push(cIdx, ri + j1, ri + j)
        }
      }
    }
  }
  toGeometry() {
    const g = new BufferGeometry()
    g.setAttribute('position', new Float32BufferAttribute(this.pos, 3))
    g.setAttribute('normal', new Float32BufferAttribute(this.nrm, 3))
    g.setAttribute('aLineCenter', new Float32BufferAttribute(this.ctr, 3))
    g.setAttribute('aSdp', new Float32BufferAttribute(this.sdp, 4))
    g.setAttribute('color', new Float32BufferAttribute(this.col, this.alpha ? 4 : 3))
    g.setAttribute('aColorHE', new Float32BufferAttribute(this.he, 3))
    g.setIndex(new Uint32BufferAttribute(this.idx, 1))
    g.computeBoundingSphere()
    return g
  }
}

/** Sample t on [t0, t1] with a step (plus both ends). */
export function samples(t0, t1, step) {
  const n = Math.max(1, Math.ceil((t1 - t0) / step))
  return Array.from({ length: n + 1 }, (_, i) => t0 + ((t1 - t0) * i) / n)
}

/**
 * clubBrush(m) -> [[p0, p1, r0, r1], ...]: the brush of a club hair, keratin fibrils that splay from the club's lower
 * pole into the epithelial sac that anchors it (hair-pilosebaceous §6 "brush-like root"). Shared by the 3D mesh and the
 * section capsules: the mesh has 14 around a terminal club (6 vellus), alternately short and long; the section only
 * the pair in the follicle's lay plane (+-n, which a longitudinal section holds), terminal clubs only, at the shaft's
 * priority: a club's grid cell must keep room for shaft, papilla, sheath and the plexus within tier 0's 16 taps.
 */
export function clubBrush(m, nb = m.vellus ? 6 : 14, phase0 = 0.5) {
  const cc = m.axis(m.tClub)
  const out = []
  for (let j = 0; j < nb; j++) {
    const ph = ((j + phase0) / nb) * 2 * Math.PI
    const e = v3.add(v3.scale(m.n, Math.cos(ph)), v3.scale(m.b, Math.sin(ph)))
    const long = j % 2 // long fibres reach deeper, short ones splay wider; all stay inside the sac (orsProfile)
    const p0 = v3.mad(v3.mad(cc, m.a, m.clubR * 0.6), e, m.clubR * 0.6)
    const p1 = v3.mad(v3.mad(cc, m.a, m.clubR * (1.25 + 0.2 * long)), e, m.clubR * (1.0 - 0.1 * long))
    out.push([p0, p1, m.clubR * 0.2, m.clubR * 0.06])
  }
  return out
}

// ---------------------------------------------------------------------------------------------
// Follicle meshes

/** Halo weight along the axis: perifollicular inflammation tints the infundibular sheath (follicle.halo). */
const haloWeight = (m) => (t) => 1 - smooth(m.tDuct * 0.6, m.tBulge, t)

/**
 * addFollicleShell(acc, m): the outer (CTS) surface of the whole follicle (L0 "follicle shell", §1.3), drawn
 * translucent in the epithelium colour (viableEpidermis alpha 0.5, §2.11) so the hair, bulb and club show through.
 */
export function addFollicleShell(acc, m, seg = m.phase === 'anagen' && !m.vellus ? 10 : 8) {
  // 40 um rings along the sheath, 15 um over the closing bulb / papilla end
  const tEndFine = Math.max(0, m.tShellEnd - 0.12 * Math.max(m.k, 0.75))
  const ts = [...samples(0, tEndFine, 0.04), ...samples(tEndFine, m.tShellEnd, 0.012).slice(1)]
  // refine the closing cap
  const full = ts.map((t) => [t, shellRadius(m, t)])
  full[full.length - 1][1] = 0
  // drop rings the straight sheath does not need (radius linear to < 0.5 um, rings <= 0.12 mm apart; the top 0.2 mm
  // keeps every ring so the live-stack lift of the canal stays smooth): about half the L0 triangles
  const prof = [full[0]]
  for (let i = 1; i < full.length - 1; i++) {
    const a = prof[prof.length - 1]
    const c = full[i + 1]
    const b = full[i]
    const lin = a[1] + ((c[1] - a[1]) * (b[0] - a[0])) / Math.max(1e-9, c[0] - a[0])
    if (b[0] < 0.2 || c[0] - a[0] > 0.12 || Math.abs(lin - b[1]) > 0.0005 || b[0] >= tEndFine - 1e-9) prof.push(b)
  }
  prof.push(full[full.length - 1])
  acc.revolve(m, prof, { seg, fol: m.index, col: COL.epithelium, he: COL_HE.epithelium, alpha: COL.epitheliumAlpha, halo: haloWeight(m) })
}

/** addFollicleInner(accOpaque, accTranslucent, m): bulb contents, papilla, club, germ, cord (opaque) and the IRS
 * + infundibular keratin/sebum lining (translucent). */
export function addFollicleInner(acc, accT, m) {
  const fol = m.index
  const seg = m.vellus ? 8 : 10
  if (m.phase === 'anagen') {
    // dermal papilla (pear/onion: ellipsoid w x h along the axis)
    acc.ellipsoid(m.axis(m.tPap), m.a, m.n, m.b, m.papH / 2, m.papW / 2, m.papW / 2, { seg, rings: 6, fol, col: COL.papilla, he: COL_HE.papilla })
    // pigmented matrix cap over the upper half of the papilla (melanogenic zone): a shell over the DP apex
    const capProf = []
    for (let i = 0; i <= 6; i++) {
      const th = (i / 6) * (Math.PI / 2)
      // outer cap surface from the apex (t = tPapApex - capThick) down to the DP equator
      const ry = m.papW / 2 + m.capThick
      const rx = m.papH / 2 + m.capThick
      capProf.push([m.tPap - rx * Math.cos(th), ry * Math.sin(th)])
    }
    capProf.unshift([capProf[0][0], 0])
    acc.revolve(m, capProf, { seg, fol, col: COL.matrixCap, he: COL_HE.matrixCap, clipTop: false })
    // IRS (keratinising, translucent), from the keratogenous zone to mid-isthmus; absent above (§2.3)
    const irsR = () => m.shaftR + m.irs // IRS outer surface (the companion layer belongs to the ORS side)
    const irsProf = samples(m.tIrsTop, m.tIrsBot, 0.04).map((t) => [t, irsR(t) * (0.7 + 0.3 * smooth(m.tIrsTop, m.tIrsTop + 0.05, t))])
    accT.revolve(m, irsProf, { seg, fol, col: COL.keratin, he: COL_HE.keratin, alpha: 0.45 })
  } else {
    // club hair: white, brush-like root (unpigmented keratin), anchored at bulge level
    const cc = m.axis(m.tClub)
    acc.ellipsoid(cc, m.a, m.n, m.b, m.clubR * 1.5, m.clubR, m.clubR, { seg, rings: 6, fol, col: COL.club, he: COL_HE.club })
    // brush fibres of the club: short keratin spikes into the sac wall (clubBrush; the section draws two of them)
    for (const [p0, p1, r0, r1] of clubBrush(m)) acc.tube([p0, p1], [r0, r1], { seg: 4, fol, col: COL.club, he: COL_HE.club })
    // dermal papilla (condensed, resting or rising)
    acc.ellipsoid(m.axis(m.tPap), m.a, m.n, m.b, m.dpR, m.dpR, m.dpR, { seg, rings: 6, fol, col: COL.papilla, he: COL_HE.papilla })
    if (m.phase === 'telogen') {
      // secondary germ: a small epithelial cluster between club and papilla
      const g0 = m.tGermTop
      const g1 = m.tGermBot
      acc.ellipsoid(m.axis((g0 + g1) / 2), m.a, m.n, m.b, Math.max(m.germR, (g1 - g0) / 2), m.germR, m.germR, { seg, rings: 6, fol, col: COL.epithelium, he: COL_HE.epithelium })
    } else {
      // catagen epithelial cord, regressing from the club toward the risen papilla
      const ts = samples(m.tCordTop - 0.02, m.tCordBot + m.dpR * 0.3, 0.03)
      acc.revolve(m, ts.map((t, i) => [t, i === ts.length - 1 ? 0 : m.cordR * (1 - 0.35 * smooth(m.tCordTop, m.tCordBot, t))]), { seg, fol, col: COL.epithelium, he: COL_HE.epithelium, clipTop: false })
    }
  }
  // infundibular canal lining: thin keratin (granular layer present, keratinising like the epidermis) with the
  // sebum film around the shaft, from the orifice to the duct
  const canal = samples(0, m.tDuct, 0.05).map((t) => [t, m.lumenAt(t)])
  accT.revolve(m, canal, { seg, fol, col: COL.sebum, he: COL_HE.sebum, alpha: COL.sebumAlpha })
}

/** Canal contents driven by follicle.* (§5.4): keratin plug (flag PLUG) and pus column (flag PUS) filling the
 * infundibulum; scaled per follicle in the vertex shader (0 = collapsed). */
export function addCanalContents(acc, m) {
  const fol = m.index
  const seg = m.vellus ? 6 : 8
  const ts = samples(0, m.tDuct, 0.05)
  // plug: keratin cast of the infundibular lumen, protruding a little above the orifice (keratosis pilaris pattern)
  const plug = ts.map((t) => [t, m.lumenAt(t) * 0.98])
  plug.unshift([-m.lumenR0 * 0.5, m.lumenR0 * 0.6], [-m.lumenR0 * 0.9, 0])
  plug.sort((p, q) => p[0] - q[0])
  plug.push([m.tDuct + 0.01, 0])
  acc.revolve(m, plug, { seg, fol, flag: FLAG.PLUG, col: COL.keratin, he: COL_HE.keratin, clipTop: false })
  // pus: neutrophils packing the infundibulum (distends it; the shader widens it with the pustule value)
  const pus = ts.map((t) => [t, m.lumenAt(t) * 0.97])
  pus.push([m.tDuct + 0.015, 0])
  pus.unshift([0, 0])
  acc.revolve(m, pus, { seg, fol, flag: FLAG.PUS, col: COL.pus, he: COL_HE.pus })
}

// ---------------------------------------------------------------------------------------------
// Capsules (section faces, probes, picking). Baseline coordinates (LR-3). Priorities: innermost highest.

export const PRIORITY = Object.freeze({
  // CLUB 10: the white club wins over the brown shaft it ends (QC A16)
  // BULGE 6 (LM, was 7): the bulge is a short wider stretch of the same sheath; ranked above the isthmus / inferior
  // capsules it sectioned as a separate sphero-cylinder whose CTS ring cut across the follicle (an oval ring around the
  // club at stop 5 and around the bulge at the old stop 6); at equal priority the nearest axis wins (one outline)
  HAIR_SHAFT: 9, HAIR_PAPILLA: 9, CLUB: 10, BULB: 8, CATAGEN_CORD: 8, SEBACEOUS_DUCT: 8, SEBACEOUS: 7, BULGE: 6,
  INFUNDIBULUM: 6, ISTHMUS: 6, FOLLICLE: 6, APM: 6, PALISADE: 4,
})

/** The white club in section: the brush-like bulb (the ellipsoid of the mesh, a capsule of radius clubR) and the
 * unpigmented lowest `clubUnpigmentedMm` of the shaft above it (true shaft radius, as the mesh); CLUB outranks
 * HAIR_SHAFT, so a section through a resting follicle shows a white club under the brown shaft (QC A16). */
export const clubTopT = (m) => m.tClub - DESIGN.clubUnpigmentedMm * Math.max(m.k, 0.6)
function clubCaps(cap, m) {
  cap('CLUB', clubTopT(m), m.tClub, m.shaftR, m.shaftR, 'club')
  cap('CLUB', m.tClub - m.clubR * 0.5, m.tClub + m.clubR * 0.5, m.clubR, m.clubR, 'club')
}

/** follicleCapsules(m) -> [{ a, b, ra, rb, kind, id, priority }] for the follicle itself (gland, APM and palisade
 * capsules come from their own modules). */
export function follicleCapsules(m) {
  const out = []
  const R = (t) => shellRadius(m, t)
  const cap = (kind, t0, t1, r0, r1, sub, pri = PRIORITY[kind]) => out.push({ a: m.axis(t0), b: m.axis(t1), ra: r0, rb: r1 ?? r0, kind, id: `${m.id}.${sub}`, priority: pri })
  cap('INFUNDIBULUM', 0, m.tDuct, R(0), R(m.tDuct), 'infundibulum')
  cap('ISTHMUS', m.tDuct, m.tBulge, R(m.tDuct), R(m.tBulge - 0.03), 'isthmus')
  cap('BULGE', m.tBulge - 0.04, m.tBulge + 0.04, R(m.tBulge), R(m.tBulge), 'bulge')
  if (m.phase === 'anagen') {
    const tInf = m.tBulb - 1.2 * m.bulbR
    cap('FOLLICLE', m.tBulge, tInf, R(m.tBulge + 0.05), R(tInf), 'inferior')
    cap('BULB', m.tBulb, m.tBulb, m.bulbR + m.cts, m.bulbR + m.cts, 'bulb')
    cap('HAIR_PAPILLA', m.tPap - (m.papH - m.papW) / 2, m.tPap + (m.papH - m.papW) / 2, m.papW / 2, m.papW / 2, 'papilla')
  } else if (m.phase === 'telogen') {
    // (LM) the sac follows the mesh's own profile (shellRadius) in three cones instead of one cone from the bulge to
    // the germ (which sectioned as a fat cone with no germ): wide around the club, narrowing below its pole into the
    // secondary germ (CATAGEN_CORD kind: the basaloid epithelial strand below a club, telogen germ or catagen cord),
    // which caps the papilla ball. Equal priorities: the nearest axis wins, so the chain sections as one outline.
    // knots where the profile bends: bulge, start of the narrowing below the club, germ top, germ base (three cones:
    // tier 0 lists only 16 capsules per grid cell and the superficial plexus shares the club's cells)
    const ts = [m.tBulge, m.tClub + m.clubR, m.tGermTop, m.tGermBot]
    for (let i = 0; i + 1 < ts.length; i++) {
      const germ = ts[i] >= m.tGermTop - 1e-9
      cap(germ ? 'CATAGEN_CORD' : 'FOLLICLE', ts[i], ts[i + 1], R(ts[i]), R(ts[i + 1]), germ ? 'germ' : 'sac', germ ? PRIORITY.FOLLICLE : undefined)
    }
    clubCaps(cap, m)
    if (!m.vellus) for (const [p0, p1, r0, r1] of clubBrush(m, 2, 0)) out.push({ a: p0, b: p1, ra: r0, rb: r1, kind: 'CLUB', id: `${m.id}.club`, priority: PRIORITY.HAIR_SHAFT })
    cap('HAIR_PAPILLA', m.tPap, m.tPap, m.dpR, m.dpR, 'papilla')
  } else {
    cap('FOLLICLE', m.tBulge, m.tClub, R(m.tBulge + 0.03), R(m.tClub), 'inferior')
    clubCaps(cap, m)
    cap('CATAGEN_CORD', m.tCordTop, m.tCordBot, R(m.tCordTop + 0.05), R(m.tCordBot), 'cord')
    cap('HAIR_PAPILLA', m.tPap, m.tPap, m.dpR, m.dpR, 'papilla')
  }
  // the shaft inside the canal (root -> orifice)
  cap('HAIR_SHAFT', m.tRoot, 0, m.shaftR, m.shaftR, 'shaft')
  return out
}
