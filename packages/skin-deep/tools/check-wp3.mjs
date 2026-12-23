#!/usr/bin/env node
// tools/check-wp3.mjs — WP3 acceptance checks (SPEC §6 WP3) for the hair and pilosebaceous units.
//   node tools/check-wp3.mjs                         Node checks on the headless ctx (geometry measured from the
//                                                    built meshes, the JS twin of the pose shader, capsules, anchors)
//   node tools/check-wp3.mjs --browser <buildDir>    + browser checks (Playwright, SwiftShader): inventory, palette
//                                                    uniforms, hair visibility / not-darkened pixels at the Block
//                                                    preset, goosebump purity of the rendered image, true-scale
//                                                    notice, pick, no console errors, no recompiles. [--port N]
// Exit 1 on any failure.
//
// Acceptance (§6 WP3):
//  1. 30 follicles {5, 1, 14, 3, 7}; 20 terminal shafts 45 um, 10 vellus 20 um; lengths in range; tips < 5 um.
//  2. tilt 35 +/- 1; emergence 25 +/- 3; lay within 10 deg of the HAIR_LAY field; anagen bulb centre 1.32 +/- 0.05;
//     telogen club 0.30 +/- 0.03; vellus bulbs <= 0.5 mm and never in fat.
//  3. gland and APM on the +lay side; APM from the bulge (450 um along the axis) to the papillary dermis; IRS absent
//     above the isthmus; pigment only in anagen bulbs; no medulla.
//  4. goosebump state apm 0 -> 1 -> 0 is a pure function (identical uniforms / meshes / pixels).
//  5. Block view: hairs visible by their own light (lighter than the skin behind), shader colours = palette.

import { execSync } from 'node:child_process'
import { readFileSync, readdirSync } from 'node:fs'
import { inflateSync } from 'node:zlib'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, join } from 'node:path'
import { createHeadlessContext } from '../src/core/headless.js'
import { baselineState, finalizeState, cloneState } from '../src/core/state.js'
import { layerStack, layerAt, surfaceHeight, remapDepth } from '../src/core/layers.js'
import { layAngleDeg } from '../src/core/layout.js'
import { LAYER, KIND_NAMES, EXPECTED_INVENTORY } from '../src/core/contract.js'
import { A, val, DERIVED } from '../src/data/anatomy.js'
import { linearRgb, LIVING } from '../src/data/palette.js'
import { createEngine } from '../src/core/engine.js'
import { registerAll } from '../src/scenarios/index.js'
import { buildPilo, updatePilo, onFramePilo, piloDebug } from '../src/anatomy/pilo/index.js'
import { posePoint, THETA_MAX, ambientApm, follicleStates } from '../src/anatomy/pilo/hair-state.js'
import { hairColours, shaftModel } from '../src/anatomy/pilo/hair-shaft.js'
import { COL, shellRadius, clubTopT } from '../src/anatomy/pilo/follicle.js'
import { PILO_POSE_GLSL, HAIR_VERT, HAIR_FRAG, HAIR_DEPTH_FRAG, followerVsDecl, FOLLICLE_VS_BEGIN, FOLLICLE_FS_COLOR, LENS_VS_BEGIN } from '../src/anatomy/pilo/glsl/hair.glsl.js'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const DEG = 180 / Math.PI
let passed = 0
const failures = []
const notes = []
function check(name, ok, detail = '') {
  if (ok) passed++
  else failures.push(`${name}${detail ? ` -- ${detail}` : ''}`)
  return ok
}
const near = (a, b, tol) => Math.abs(a - b) <= tol
const fmt = (v, d = 3) => (typeof v === 'number' ? v.toFixed(d) : String(v))
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const len = (a) => Math.hypot(a[0], a[1], a[2])

// ---------------------------------------------------------------------------------------------
// build on the headless ctx

const ctx = createHeadlessContext()
await buildPilo(ctx)
const P = piloDebug()
const L = ctx.layout
const base = ctx.state

// ---- 1. counts, shafts --------------------------------------------------------------------------
const roles = {}
for (const m of P.models) roles[m.role] = (roles[m.role] ?? 0) + 1
const want = val('folliclePhaseCounts')
check('1 30 follicles', P.models.length === 30, `${P.models.length}`)
for (const k of Object.keys(want)) check(`1 phase ${k} = ${want[k]}`, roles[k] === want[k], `${roles[k]}`)
const inv = ctx.inventory.all()
for (const k of ['follicles', 'follicleAnagenT', 'follicleCatagenT', 'follicleTelogenT', 'follicleAnagenV', 'follicleTelogenV', 'hairShafts', 'hairShaftsTerminal', 'hairShaftsVellus', 'sebaceousGlands', 'arrectorPili', 'palisades']) {
  check(`1 inventory ${k} = ${EXPECTED_INVENTORY[k]}`, inv[k] === EXPECTED_INVENTORY[k], `${inv[k]}`)
}

// measure every ring of the built hair geometry: area-equivalent diameter, arc length above the skin, tip
const hairGeo = P.meshes.find((m) => m.name === 'pilo-hair').geometry
function ringsOf(geo) {
  const pos = geo.attributes.position.array
  const ctr = geo.attributes.aLineCenter.array
  const tan = geo.attributes.aTangent.array
  const hair = geo.attributes.aHair.array
  const hb = geo.attributes.aHairB.array
  const nrm = geo.attributes.normal.array
  const rings = new Map() // `${idx}|${s}` -> { idx, s, c, t, pts }
  for (let v = 0; v < pos.length / 3; v++) {
    const idx = hair[v * 4 + 1]
    const s = hair[v * 4]
    const key = `${idx}|${s.toFixed(6)}`
    const c = [ctr[v * 3], ctr[v * 3 + 1], ctr[v * 3 + 2]]
    let e = rings.get(key)
    if (!e) rings.set(key, (e = { idx, s, c, t: [tan[v * 3], tan[v * 3 + 1], tan[v * 3 + 2]], pts: [], rTrue: hb[v * 3 + 1] }))
    // side-wall vertices only (cap vertices repeat the ring with the tangent as normal; cap centres sit on c)
    const side = Math.abs(nrm[v * 3] * e.t[0] + nrm[v * 3 + 1] * e.t[1] + nrm[v * 3 + 2] * e.t[2]) < 0.5
    if (side) e.pts.push([pos[v * 3] - c[0], pos[v * 3 + 1] - c[1], pos[v * 3 + 2] - c[2]])
  }
  for (const e of rings.values()) {
    // mean caliper width of the drawn polygon = perimeter / pi; ovality from the second moments along the oval's
    // axes (exact for equispaced parameter angles)
    const n = e.pts.length
    let per = 0
    for (let k = 0; k < n; k++) per += len(sub(e.pts[(k + 1) % n], e.pts[k]))
    e.width = per / Math.PI
    let e1 = [e.t[1], -e.t[0], 0]
    const l1 = Math.hypot(...e1) || 1
    e1 = e1.map((q) => q / l1)
    const e2 = [e1[1] * e.t[2] - e1[2] * e.t[1], e1[2] * e.t[0] - e1[0] * e.t[2], e1[0] * e.t[1] - e1[1] * e.t[0]]
    let sx = 0
    let sy = 0
    for (const q of e.pts) {
      sx += dot(q, e1) ** 2
      sy += dot(q, e2) ** 2
    }
    e.oval = Math.sqrt(sx / Math.max(sy, 1e-30))
  }
  const byHair = new Map()
  for (const e of rings.values()) {
    if (!byHair.has(e.idx)) byHair.set(e.idx, [])
    byHair.get(e.idx).push(e)
  }
  for (const list of byHair.values()) list.sort((a, b) => a.s - b.s)
  return byHair
}
const rings = ringsOf(hairGeo)
let tipMax = 0
for (const sm of P.shafts) {
  const f = sm.f
  const list = rings.get(f.index)
  const above = list.filter((e) => e.s >= 0)
  // diameter: geometric mean of the oval's semi-axes over the untapered rings (area-equivalent)
  const full = above.filter((e) => e.s > 0.2 && e.s < sm.L - sm.taper - 0.05)
  const dUm = (full.reduce((a, e) => a + e.width, 0) / full.length) * 1000
  const ov = full.reduce((a, e) => a + e.oval, 0) / full.length
  const want = f.terminal ? val('terminalShaftUm') : val('vellusShaftUm')
  check(`1 ${f.id} shaft ${want} um`, near(dUm, want, 0.5), `${fmt(dUm, 2)} um`)
  check(`1 ${f.id} oval ${val('shaftOvality')}`, near(ov, val('shaftOvality'), 0.02), fmt(ov))
  let arc = 0
  for (let i = 1; i < above.length; i++) arc += len(sub(above[i].c, above[i - 1].c))
  const [lo, hi] = f.terminal ? [7, 14] : A.vellusLengthMm.range // §2.3 terminal "7-14 per hair"; vellus 0.5-2
  check(`1 ${f.id} length in range`, arc >= lo - 0.05 && arc <= hi + 0.05 && near(arc, f.shaftLengthMm, 0.03), `${fmt(arc)} mm (layout ${fmt(f.shaftLengthMm)})`)
  const tip = above[above.length - 1]
  const tipDiamUm = tip.width * 1000
  tipMax = Math.max(tipMax, tipDiamUm)
  check(`1 ${f.id} tip tapers to < 5 um`, tipDiamUm < 5, `${fmt(tipDiamUm, 2)} um`)
}
const meanT = P.shafts.filter((s) => s.f.terminal).reduce((a, s) => a + s.L, 0) / 20
check('1 terminal mean length 10 mm', near(meanT, val('terminalLengthMm'), 0.05), fmt(meanT))
notes.push(`tips: max ${fmt(tipMax, 2)} um; terminal mean length ${fmt(meanT, 2)} mm`)

// ---- 2. geometry --------------------------------------------------------------------------------
const hairLie = []
for (const m of P.models) {
  const f = m.f
  const tilt = Math.asin(-m.a[2]) * DEG
  check(`2 ${f.id} tilt 35 +/- 1`, near(tilt, val('follicleTiltDeg'), 1), fmt(tilt, 2))
  // follicle axis heads against the lay (bulb on the distal / upstream side, §1.5)
  check(`2 ${f.id} axis against the lay`, m.a[0] * f.layDir[0] + m.a[1] * f.layDir[1] < 0)
  const sm = P.shafts[m.index]
  const p1 = sm.pointAt(0.1)
  const p3 = sm.pointAt(0.3)
  const em = Math.atan2(p3[2] - p1[2], Math.hypot(p3[0] - p1[0], p3[1] - p1[1])) * DEG
  check(`2 ${f.id} emergence 25 +/- 3`, near(em, val('emergenceAngleDeg'), 3), fmt(em, 2))
  // lay: the above-skin chord (orifice -> tip) versus the hair-lay field at the orifice
  const tip = sm.pointAt(sm.L)
  const chord = Math.atan2(tip[1] - f.orifice[1], tip[0] - f.orifice[0]) * DEG
  const field = layAngleDeg(f.orifice[0], f.orifice[1])
  const dev = Math.abs(((chord - field + 540) % 360) - 180)
  check(`2 ${f.id} lay within 10 deg of the field`, dev <= 10, `${fmt(dev, 2)} deg (field ${fmt(field, 1)}, HAIR_LAY ${val('hairLayUlnarDeg')})`)
  // the hair stays above the skin (min 3 deg flattening, never dips in)
  let minClear = Infinity
  for (let s = 0.3; s <= sm.L; s += 0.25) {
    const p = sm.pointAt(s)
    minClear = Math.min(minClear, p[2] - layerStack(Math.max(-5, Math.min(5, p[0])), Math.max(-5, Math.min(5, p[1])), base).zTop)
  }
  check(`2 ${f.id} shaft above the skin`, minClear > 0, `min clearance ${fmt(minClear)} mm`)
  // QC A6: "shaft leaves surface at 25 deg then curves toward skin" (§2.3), "body hair lies close to the skin",
  // "long arm hairs bend back to lie nearly flat" (hair-pilosebaceous §2): the crest is well inside the hair and low,
  // and the distal half lies close to the skin
  {
    let hMax = -Infinity
    let sMax = 0
    let distalMax = -Infinity
    const hAt = (s) => {
      const p = sm.pointAt(s)
      return p[2] - surfaceHeight(Math.max(-5, Math.min(5, p[0])), Math.max(-5, Math.min(5, p[1])))
    }
    for (let s = 0; s <= sm.L; s += 0.05) {
      const h = hAt(s)
      if (h > hMax) {
        hMax = h
        sMax = s
      }
      if (s >= sm.L / 2) distalMax = Math.max(distalMax, h)
    }
    const hTip = hAt(sm.L)
    if (f.terminal) {
      check(`2 ${f.id} hair crest 0.5-1.0 mm above the skin, 2-5 mm out`, hMax >= 0.5 && hMax <= 1.0 && sMax >= 2 && sMax <= 5, `${fmt(hMax)} mm at ${fmt(sMax, 2)} mm`)
      check(`2 ${f.id} distal half within 0.9 mm of the skin, tip below the crest`, distalMax <= 0.9 && hTip < hMax - 0.1, `distal max ${fmt(distalMax)}, tip ${fmt(hTip)} mm`)
    } else check(`2 ${f.id} vellus hair within 0.6 mm of the skin`, hMax <= 0.6, `${fmt(hMax)} mm`)
    hairLie.push({ id: f.id, terminal: f.terminal, hMax, sMax, hTip })
  }
  // in the canal the shaft runs on the follicle axis
  const pc = sm.pointAt(-Math.min(0.2, sm.root / 2))
  const t = dot(sub(pc, m.o), m.a)
  const off = len(sub(pc, m.axis(t)))
  check(`2 ${f.id} shaft in the canal on the axis`, off < 0.002, `${fmt(off * 1000, 2)} um off axis`)
  const depth = (q) => f.orifice[2] - q[2]
  const st = layerStack(f.orifice[0], f.orifice[1], base)
  if (m.phase === 'anagen') {
    const b = m.axis(m.tBulb)
    const d = depth(b)
    if (f.terminal) {
      check(`2 ${f.id} anagen bulb centre 1.32 +/- 0.05`, near(d, DERIVED.bulbDepthMm, 0.05), fmt(d))
      const dermBot = -layerStack(Math.max(-5, Math.min(5, b[0])), Math.max(-5, Math.min(5, b[1])), base).dermBot
      notes.push(`${f.id} bulb centre ${fmt(d)} mm below the orifice, ${fmt(-b[2] - dermBot)} mm from the dermis-fat border`)
      check(`2 ${f.id} bulb at the dermis-fat junction (+/- 0.15)`, Math.abs(-b[2] - dermBot) < 0.15)
    } else {
      const bottom = m.axis(m.tBulb + m.bulbR)
      const dermBotAt = layerStack(bottom[0], bottom[1], base).dermBot
      check(`2 ${f.id} vellus bulb <= 0.5 mm`, d <= 0.5, fmt(d))
      check(`2 ${f.id} vellus bulb never in fat`, bottom[2] > dermBotAt, `bottom ${fmt(bottom[2])} vs dermBot ${fmt(dermBotAt)}`)
    }
  }
  if (m.role === 'telogenT') {
    const d = depth(m.axis(m.tClub))
    check(`2 ${f.id} telogen club 0.30 +/- 0.03`, near(d, val('telogenClubDepthMm'), 0.03), fmt(d))
    check(`2 ${f.id} telogen base 0.40`, near(depth(m.axis(m.len)), DERIVED.telogenBaseDepthMm, 0.01))
  }
  if (m.role === 'telogenV') check(`2 ${f.id} vellus telogen base 0.26`, near(depth(m.axis(m.len)), DERIVED.vellusTelogenBaseDepthMm, 0.01))
  if (m.role === 'catagenT') check(`2 ${f.id} catagen base 0.80`, near(depth(m.axis(m.len)), DERIVED.catagenBaseDepthMm, 0.01))
  check(`2 ${f.id} orifice on the skin surface`, near(f.orifice[2], st.zTop, 1e-6))
}

{
  const T = hairLie.filter((h) => h.terminal)
  notes.push(`hair lie (QC A6): terminal crest ${fmt(Math.min(...T.map((h) => h.hMax)), 2)}-${fmt(Math.max(...T.map((h) => h.hMax)), 2)} mm at ${fmt(Math.min(...T.map((h) => h.sMax)), 1)}-${fmt(Math.max(...T.map((h) => h.sMax)), 1)} mm, tips ${fmt(Math.min(...T.map((h) => h.hTip)), 2)}-${fmt(Math.max(...T.map((h) => h.hTip)), 2)} mm above the skin; ${P.shafts.filter((q) => q.restedMm > 0).length} hairs rest on the skin`)
}

// ---- 3. gland, APM, IRS, pigment, medulla -------------------------------------------------------
const papAt = (p) => layerAt(p[0], p[1], p[2], base).layer
const apmChord = []
for (const m of P.models) {
  const f = m.f
  const lay = [f.layDir[0], f.layDir[1], 0]
  const g = P.glands[m.index]
  const a = P.apms[m.index]
  const offAxis = (p) => {
    const t = dot(sub(p, m.o), m.a)
    return sub(p, m.axis(t))
  }
  check(`3 ${f.id} gland on the +lay side`, dot(offAxis(g.centre), lay) > 0, fmt(dot(offAxis(g.centre), lay)))
  check(`3 ${f.id} APM on the +lay side`, dot(offAxis(a.mid), lay) > 0 && dot(offAxis(a.start), lay) > 0, fmt(dot(offAxis(a.mid), lay)))
  const tStart = dot(sub(a.start, m.o), m.a)
  check(`3 ${f.id} APM inserts at the bulge (450 um along the axis)`, near(tStart, val('bulgeAlongAxisUm') / 1000, 0.005), fmt(tStart))
  const rStart = len(offAxis(a.start))
  check(`3 ${f.id} APM anchored on the bulge sheath`, rStart <= m.orsAt(m.tBulge) + m.cts + 1e-6, `${fmt(rStart * 1000, 1)} um from the axis`)
  const endLayer = papAt(a.end)
  check(`3 ${f.id} APM ends in the papillary dermis`, endLayer === LAYER.PAPILLARY, `layer ${endLayer}, ${fmt(a.insertionDepthMm)} mm deep`)
  const apmLen = m.vellus ? 0.35 : val('apmLengthMm')
  check(`3 ${f.id} APM length ${apmLen}`, near(a.length, apmLen, 0.01 * apmLen), fmt(a.length))
  check(`3 ${f.id} APM clears the gland`, a.clearanceMm > 0, fmt(a.clearanceMm))
  check(`3 ${f.id} gland between follicle and APM (side view)`, a.belowGlandMm > 0, `APM ${fmt(a.belowGlandMm)} mm below the gland centre`)
  // QC A11: the strand leaves the bulge level and rises to its insertion; it never sags below its origin
  let sag = 0
  for (const p of a.pts) sag = Math.max(sag, a.start[2] - p[2])
  check(`3 ${f.id} APM never dips below its bulge origin`, sag <= 1e-6, `${fmt(sag * 1000, 2)} um`)
  let rising = true
  for (let k = 1; k < a.pts.length; k++) if (a.pts[k][2] < a.pts[k - 1][2] - 1e-9) rising = false
  check(`3 ${f.id} APM rises monotonically from the bulge to the papillary dermis`, rising)
  apmChord.push({ vellus: m.vellus, chord: a.chordDeg })
  // the insertion lies on the obtuse side outside the follicle, and the strand never runs through its own follicle
  check(`3 ${f.id} APM insertion on the obtuse side, outside the follicle`, dot(sub(a.end, m.o), m.n) >= m.orsR + m.cts, `${fmt(dot(sub(a.end, m.o), m.n))} mm from the axis plane`)
  let fClr = Infinity
  a.pts.forEach((p, k) => {
    if (k < 2) return
    const t = dot(sub(p, m.o), m.a)
    fClr = Math.min(fClr, len(offAxis(p)) - (t >= 0 ? shellRadius(m, t) : 0) - a.radii[k])
  })
  check(`3 ${f.id} APM never passes through its follicle`, fClr > 0, `${fmt(fClr * 1000, 1)} um clearance`)
  // gland size: lobule envelope along the axis
  const [Lg, Wg] = g.size
  const ext = g.lobules.map((lob) => dot(sub(lob.c, g.centre), g.axes[0]))
  const spanA = Math.max(...g.lobules.map((lob, i) => ext[i] + lob.r[0])) - Math.min(...g.lobules.map((lob, i) => ext[i] - lob.r[0]))
  check(`3 ${f.id} gland ${fmt(Lg * 1000, 0)} um long (+/- 15 %)`, near(spanA, Lg, 0.15 * Lg), `${fmt(spanA * 1000, 0)} um`)
  check(`3 ${f.id} gland lobules ${m.vellus ? 2 : 3}`, g.lobules.length === (m.vellus ? 2 : val('sebaceousLobules')))
  const ductT = dot(sub(g.duct[0], m.o), m.a)
  check(`3 ${f.id} duct opens 250 um along the axis`, near(ductT, val('infundibulumLengthUm') / 1000, 0.002), fmt(ductT))
  check(`3 ${f.id} gland in the dermis (not the epidermis, not fat)`, [LAYER.PAPILLARY, LAYER.RETICULAR].includes(papAt(g.centre)))
}
{
  const T = apmChord.filter((c) => !c.vellus).map((c) => c.chord)
  const V = apmChord.filter((c) => c.vellus).map((c) => c.chord)
  notes.push(`APM chord (QC A11, no sag): terminal ${fmt(Math.min(...T), 1)}-${fmt(Math.max(...T), 1)} deg, vellus ${fmt(Math.min(...V), 1)}-${fmt(Math.max(...V), 1)} deg (a straight 0.6 mm strand from the bulge sheath to a 0.11 mm insertion cannot be much shallower than ~26-28 deg)`)
}
// IRS / pigment / club colours measured on the geometry
function verts(name, colour) {
  const g = P.meshes.find((x) => x.name === name).geometry
  const pos = g.attributes.position.array
  const col = g.attributes.color.array
  const k = g.attributes.color.itemSize
  const sdp = g.attributes.aSdp.array
  const out = []
  for (let v = 0; v < pos.length / 3; v++) {
    if (Math.abs(col[v * k] - colour[0]) < 1e-6 && Math.abs(col[v * k + 1] - colour[1]) < 1e-6 && Math.abs(col[v * k + 2] - colour[2]) < 1e-6) {
      out.push({ p: [pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]], fol: Math.round(sdp[v * 4]) })
    }
  }
  return out
}
const irs = verts('pilo-inner-t', COL.keratin)
let irsTopMin = Infinity
const irsFols = new Set()
for (const v of irs) {
  const m = P.models[v.fol]
  irsFols.add(m.role)
  irsTopMin = Math.min(irsTopMin, dot(sub(v.p, m.o), m.a))
}
check('3 IRS present', irs.length > 0)
check('3 IRS absent above the isthmus (none in the infundibulum)', irsTopMin >= val('infundibulumLengthUm') / 1000 - 1e-6, `IRS top ${fmt(irsTopMin)} mm along the axis`)
check('3 IRS only in anagen follicles', [...irsFols].every((r) => r.startsWith('anagen')), [...irsFols].join(','))
const pig = verts('pilo-inner', COL.matrixCap)
const pigBad = pig.filter((v) => {
  const m = P.models[v.fol]
  return m.phase !== 'anagen' || len(sub(v.p, m.axis(m.tBulb))) > m.bulbR + 1e-6
})
check('3 pigment only in anagen bulbs', pig.length > 0 && pigBad.length === 0, `${pigBad.length} of ${pig.length} pigmented vertices outside an anagen bulb`)
const pigFols = new Set(pig.map((v) => P.models[v.fol].id))
check('3 every anagen bulb has its matrix cap', P.models.filter((m) => m.phase === 'anagen').every((m) => pigFols.has(m.id)))
const club = verts('pilo-inner', COL.club)
check('3 white clubs only in telogen / catagen', club.length > 0 && club.every((v) => P.models[v.fol].phase !== 'anagen'))
// QC A16: the club end of a resting shaft is white in section (CLUB outranks HAIR_SHAFT over the unpigmented end) and
// on the 3D shaft (aHairClub); anagen shafts keep their pigment to the keratogenous zone
{
  let secOk = 0
  let secN = 0
  const secBad = []
  for (const m of P.models) {
    if (m.phase === 'anagen') continue
    const top = clubTopT(m)
    const probe = (t) => {
      const p = m.axis(t)
      return Math.abs(p[0]) <= 5 && Math.abs(p[1]) <= 5 ? ctx.capsules.query(...p) : 'out'
    }
    const a = probe(m.tClub - 0.25 * (m.tClub - top))
    const b = probe(top - 0.03)
    if (a === 'out' || b === 'out') continue
    secN++
    if (a === `${m.id}.club` && b === `${m.id}.shaft`) secOk++
    else secBad.push(`${m.id}: ${a} / ${b}`)
  }
  check('3 resting shafts end in a white club in section (club over its lowest 0.12 mm, brown shaft above)', secN >= 20 && secOk === secN, `${secOk}/${secN} ${secBad.slice(0, 3).join('; ')}`)
  const ha = hairGeo.attributes
  let clubV = 0
  let clubBad = 0
  for (let v = 0; v < ha.aHairClub.count; v++) {
    const w = ha.aHairClub.array[v]
    if (w <= 0) continue
    clubV++
    const sm = P.shafts[Math.round(ha.aHair.array[v * 4 + 1])]
    if (P.models[sm.f.index].phase === 'anagen' || ha.aHair.array[v * 4] > sm.clubS + 0.0041) clubBad++
  }
  check('3 3D shaft: white club end only on catagen / telogen roots', clubV > 0 && clubBad === 0, `${clubV} club vertices, ${clubBad} misplaced`)
  check('3 hair shader takes the club colour from the palette (hairClub)', /uHairClub/.test(HAIR_FRAG) && hairColours().uHairClub.every((v, i) => near(v, linearRgb('hairClub')[i], 1e-9)))
}
check('3 no medulla (SPEC medulla absent, no medulla geometry or kind)', val('medulla') === 'absent' && !KIND_NAMES.some((k) => /MEDULLA/i.test(k)) && !/medulla\s*[=(]/i.test(HAIR_FRAG))

// ---- capsules, anchors -------------------------------------------------------------------------
const caps = ctx.capsules.list()
check('capsules registered (>= 10 per follicle)', caps.length >= 300, `${caps.length}`)
const wp3Kinds = new Set(['HAIR_SHAFT', 'FOLLICLE', 'INFUNDIBULUM', 'ISTHMUS', 'BULGE', 'BULB', 'HAIR_PAPILLA', 'CLUB', 'CATAGEN_CORD', 'SEBACEOUS', 'SEBACEOUS_DUCT', 'APM', 'PALISADE'])
check('capsule kinds are WP3 kinds', caps.every((c) => wp3Kinds.has(c.kind)))
const shaftCaps = caps.filter((c) => c.kind === 'HAIR_SHAFT')
check('shaft capsules at true radius', shaftCaps.length === 30 && shaftCaps.every((c) => {
  const f = L.follicles.find((q) => c.id.startsWith(q.id + '.'))
  return near(c.ra * 2000, f.shaftUm, 1e-9)
}))
const bulbCaps = caps.filter((c) => c.kind === 'BULB')
check('bulb capsules = anagen follicles (8)', bulbCaps.length === 8)
const inBlockProbes = P.models.map((m) => m.axis(Math.min(0.2, m.tRoot / 2))).filter((p) => Math.abs(p[0]) <= 5 && Math.abs(p[1]) <= 5)
const probeHits = inBlockProbes.filter((p) => ctx.capsules.query(...p) !== null).length
check('capsule grid finds every canal inside the block (JS mirror of the section lookup, tier-0 taps)', probeHits === inBlockProbes.length, `${probeHits} / ${inBlockProbes.length}`)
const REFS = ['F01.shaft@4', 'F20.shaft@0.8', 'F00.infundibulum', 'F00.bulb', 'F00.papilla', 'F06.club', 'F05.mid', 'F00.bulge', 'F00.orifice', 'F00.sebaceous', 'F00.apm', 'F00.palisade', 'F01.shaft@0.2']
for (const r of REFS) {
  const p = ctx.anchors.get(r)
  if (r === 'F00.bulb' || r === 'F00.papilla') {
    // F00 is sectioned by the radial face (§2.10): its bulb lies outside the excised block (SPEC-ERRATA WP3-5)
    check(`anchor ${r} null (outside the block)`, p === null)
  } else check(`anchor ${r} resolves`, Array.isArray(p) && p.every(Number.isFinite), JSON.stringify(p))
}
for (const m of P.models) {
  for (const name of ['orifice', 'infundibulum', 'isthmus', 'bulge', 'sebaceous', 'apm', 'palisade', 'mid', 'shaft', 'tip']) {
    if (!ctx.anchors.has(`${m.id}.${name}`)) check(`anchor ${m.id}.${name} published`, false)
  }
}
const s4 = ctx.anchors.get('F01.shaft@4')
check('F01.shaft@4 is above the skin and 4 mm along the hair', s4 && s4[2] > layerStack(s4[0], s4[1], base).zTop)

// ---- 4. goosebumps (pure), cut, presence, folliculitis ------------------------------------------
const U = P.uniforms
const snap = () => [U.uSdpFolA.value.slice(), U.uSdpFolB.value.slice(), U.uSdpFolC.value.slice()]
const same = (a, b) => a.every((x, i) => x.length === b[i].length && x.every((v, j) => v === b[i][j]))
const withHair = (fields) => {
  const s = baselineState()
  Object.assign(s.zones[0].fields.hair, fields)
  return finalizeState(s)
}
const dirtyAll = { zones: ['Z0'], hair: true, follicle: true, settings: true, overrides: true, any: true }
const geoBefore = hairGeo.attributes.position.array.slice()
// Pinned roots, quadratic tip deflection, deterministic rest and idle behaviour.
{
  const root = ctx.anchors.get('F01.orifice')
  const tip = ctx.anchors.get('F01.tip')
  const frame = { ...ctx, viewports: { main: ctx.cameraApi.getView() }, settings: { reducedMotion: false }, frozen: false }
  let draws = 0
  frame.loop = { invalidate: () => draws++ }
  onFramePilo(frame, 16, 1)
  const moved = len(sub(ctx.anchors.get('F01.tip'), tip))
  const half = P.shafts[1].L / 2
  const halfway = ctx.anchors.get('F01.shaft@' + half)
  check('4 breeze pins root', len(sub(root, ctx.anchors.get('F01.orifice'))) === 0)
  check('4 breeze bends tip by <1% of length', moved > 0 && moved < 0.01 * P.shafts[1].L)
  onFramePilo(frame, 16, 1.016)
  check('4 breeze redraws are capped', draws === 1)
  frame.frozen = true
  onFramePilo(frame, 16, 0)
  check('4 freeze restores tip and bend', len(sub(tip, ctx.anchors.get('F01.tip'))) === 0 && near(len(sub(halfway, ctx.anchors.get('F01.shaft@' + half))), moved / 4, 1e-6))
  frame.frozen = false
  frame.settings.reducedMotion = true
  onFramePilo(frame, 16, 2)
  frame.settings.reducedMotion = false
  frame.viewports.main.H = 0.025
  onFramePilo(frame, 16, 3)
  check('4 reduced motion and cell view stay idle', draws === 2 && U.uSdpBreeze.value.every((x) => x === 0))
}
const u0 = snap()
updatePilo(ctx, withHair({ apm: 1 }), dirtyAll)
const u1 = snap()
const theta1 = piloDebug().theta
updatePilo(ctx, withHair({ apm: 0 }), dirtyAll)
const u2 = snap()
check('4 apm 0 -> 1 -> 0 restores every uniform exactly', same(u0, u2))
check('4 apm 1 changes the pose', !same(u0, u1))
check('4 no geometry rebuilt by goosebumps', piloDebug().meshes[0].geometry.attributes.position.array.every((v, i) => v === geoBefore[i]))
check('4 rotation at apm 1 = 35 deg', theta1.every((t) => near(t * DEG, 35, 1e-9)), fmt(theta1[0] * DEG))
// hair angle 25 -> 60, papule 0.15 mm, APM shortens 20-30 % (JS twin of the shader pose)
let maxErr = 0
const shortening = []
for (const m of P.models) {
  const i = m.index
  const sm = P.shafts[i]
  const amp = 1
  const q1 = posePoint(m.f, sm.pointAt(0.1), THETA_MAX, amp, { rigid: true })
  const q3 = posePoint(m.f, sm.pointAt(0.3), THETA_MAX, amp, { rigid: true })
  const ang = Math.atan2(q3[2] - q1[2], Math.hypot(q3[0] - q1[0], q3[1] - q1[1])) * DEG
  maxErr = Math.max(maxErr, Math.abs(ang - val('goosebumpAngleDeg')[1]))
  const basePoint = m.axis(m.len)
  const travel = len(sub(basePoint, posePoint(m.f, basePoint, THETA_MAX, amp)))
  if (m.phase === 'anagen' || m.terminal) {
    const limit = m.phase === 'anagen' && m.terminal ? 0.01 : 0.12
    check(`4 ${m.id} deep end moves less than ${limit} mm`, travel < limit, fmt(travel, 5))
  }
  const o1 = posePoint(m.f, m.o, THETA_MAX, amp, { rigid: true })
  check(`4 ${m.id} papule lifts the orifice 0.15 mm`, near(o1[2] - m.o[2], val('goosebumpPapuleMm')[1], 1e-9))
  const a = P.apms[i]
  const N = a.pts.length
  let l1 = 0
  let prev = null
  a.pts.forEach((p, k) => {
    const q = posePoint(m.f, p, THETA_MAX, amp, { w: 1 - k / (N - 1), anchored: true, lambda: a.lambda })
    if (prev) l1 += len(sub(q, prev))
    prev = q
  })
  shortening.push(1 - l1 / a.length)
}
check('4 hair stands at 60 +/- 3 deg at apm 1', maxErr <= 3, `max error ${fmt(maxErr, 2)} deg`)
const shT = shortening.filter((_, i) => P.models[i].terminal)
const shMean = shT.reduce((a, b) => a + b, 0) / shT.length
const lam = P.apms.map((a) => a.lambda)
notes.push(`APM shortening at apm 1: terminal mean ${fmt(shMean * 100, 1)} % (range ${fmt(Math.min(...shortening) * 100, 1)}-${fmt(Math.max(...shortening) * 100, 1)} %); insertion rises ${fmt(Math.min(...lam), 2)}-${fmt(Math.max(...lam), 2)} x the papule (the rest is the dimple)`)
check('4 terminal APMs shorten by apmShortening 0.25 at apm 1 (+/- 0.01)', shT.every((x) => near(x, val('apmShortening'), 0.01)), `${fmt(Math.min(...shT))}-${fmt(Math.max(...shT))}`)
const shV = shortening.filter((_, i) => !P.models[i].terminal)
notes.push(`vellus APMs (0.35 mm): shortening ${fmt(Math.min(...shV) * 100, 1)}-${fmt(Math.max(...shV) * 100, 1)} %, insertion ${fmt(Math.min(...P.apms.filter((a, i) => P.models[i].vellus).map((a) => a.insertionDepthMm)))}-${fmt(Math.max(...P.apms.filter((a, i) => P.models[i].vellus).map((a) => a.insertionDepthMm)))} mm deep (SPEC-ERRATA WP3-13)`)
check('4 vellus APMs shorten by apmShortening 0.25 at apm 1 (+/- 0.01)', shV.every((x) => near(x, val('apmShortening'), 0.01)), `${fmt(Math.min(...shV))}-${fmt(Math.max(...shV))}`)
check('4 apmAmbient: frozen shows apm 1', ambientApm(0, true) === 1)
check('4 apmAmbient: loop rest / hold / rest', ambientApm(0.2, false) === 0 && ambientApm(3, false) === 1 && ambientApm(13, false) === 0 && ambientApm(14 + 3, false) === 1)
// shaving: blunt ends at the cut length, same diameter
updatePilo(ctx, withHair({ cutAtMm: 2 }), dirtyAll)
const cutRings = ringsOf(piloDebug().meshes[0].geometry)
let cutOk = true
for (const sm of P.shafts) {
  const list = cutRings.get(sm.f.index)
  const end = list[list.length - 1]
  const wantEnd = Math.min(2, sm.L)
  const dEnd = end.width * 1000
  if (!near(end.s, wantEnd, 1e-6)) cutOk = false
  if (sm.L > 2 + sm.taper && !near(dEnd, sm.f.shaftUm, 0.5)) cutOk = false
}
check('shave: hairs end bluntly at cutAtMm with the shaft diameter', cutOk)
check('shave: anchor beyond the cut is null', ctx.anchors.get('F01.shaft@3') === null && Array.isArray(ctx.anchors.get('F01.shaft@1.5')))
updatePilo(ctx, withHair({ cutAtMm: null }), dirtyAll)
check('shave: uncut restores the geometry', piloDebug().meshes[0].geometry.attributes.position.array.length === geoBefore.length)
// presence (scar zone): a band zone with hair.present 0 removes the follicles under it
{
  const s = baselineState()
  s.zones.push({ id: 'Z1', label: 'scar', mask: { kind: 'band', a: [-6, 0], b: [6, 0], w: 3 }, feather: 0.1, profile: 'flat', fields: cloneState(s.zones[0].fields) })
  s.zones[1].fields.hair.present = 0
  const fs = finalizeState(s)
  updatePilo(ctx, fs, dirtyAll)
  const gone = L.follicles.filter((f) => Math.abs(f.orifice[1]) < 1.4)
  const kept = L.follicles.filter((f) => Math.abs(f.orifice[1]) > 1.7)
  const B = U.uSdpFolB.value
  const C = U.uSdpFolC.value
  check('present 0: follicles in the scar band hidden', gone.length > 0 && gone.every((f) => B[f.index * 4 + 3] === 0 && C[f.index * 4 + 3] === 0), `${gone.length} follicles`)
  check('present 0: follicles outside kept', kept.every((f) => B[f.index * 4 + 3] === 1))
  check('present 0: anchors of removed follicles are null', ctx.anchors.get(`${gone[0].id}.orifice`) === null)
  updatePilo(ctx, base, dirtyAll)
}
// folliculitis (§4.2.4): pustule fills the 4 named canals only, at 48 h
const S0 = { lensIdx: P.meshes.find((x) => x.name === 'pilo-lens').geometry.index.count, contentsIdx: P.meshes.find((x) => x.name === 'pilo-contents').geometry.index.count }
{
  const eng = createEngine({})
  registerAll(eng)
  // log clock (span 10 d, tau 3 h): t = ln(1 + sec / tau) / ln(1 + span / tau), at 48 h
  const st = eng.evaluate('cond-folliculitis', {}, Math.log1p((48 * 3600) / (3 * 3600)) / Math.log1p((10 * 86400) / (3 * 3600)))
  const fs = follicleStates(st, L)
  const ids = ['F01', 'F02', 'F08', 'F11']
  const pus = L.follicles.filter((f) => fs.pustule[f.index] > 0.5).map((f) => f.id)
  check('folliculitis 48 h: pus in F01, F02, F08, F11 only', JSON.stringify(pus) === JSON.stringify(ids), pus.join(','))
  check('folliculitis: halo sampled at the orifice', fs.halo[1] > 0.3, fmt(fs.halo[1]))
  updatePilo(ctx, st, dirtyAll)
  const C = U.uSdpFolC.value
  check('folliculitis: canal contents visible, pustule uniform set', piloDebug().meshes.find((x) => x.name === 'pilo-contents').visible && C[1 * 4] > 0.5)
  const lensMesh = piloDebug().meshes.find((x) => x.name === 'pilo-lens')
  const contentsMesh = piloDebug().meshes.find((x) => x.name === 'pilo-contents')
  check('folliculitis: only the 4 filled canals are drawn (contents, lenses)', lensMesh.visible && lensMesh.geometry.index.count * 30 === S0.lensIdx * 4 && contentsMesh.geometry.index.count < S0.contentsIdx / 5, `${lensMesh.geometry.index.count} lens / ${contentsMesh.geometry.index.count} contents indices`)
  updatePilo(ctx, base, dirtyAll)
  check('folliculitis: contents hidden again at baseline', !piloDebug().meshes.find((x) => x.name === 'pilo-contents').visible)
}

// ---- live layer stack: every orifice stays at the live skin surface (thickening, domes, scale, hypodermis) ----
{
  const eng = createEngine({})
  registerAll(eng)
  let worst = 0
  let worstAt = ''
  let maxLift = 0
  for (const direction of ['along-arm', 'around-arm']) {
    for (const t of [0, 0.5, 1]) {
      const cut = eng.evaluate('cut-incision', { direction }, t)
      check(`shallow incision ${direction} at ${t} preserves F01 below the split`, follicleStates(cut, L).present[1] === 1)
    }
  }
  for (const def of eng.list()) {
    for (const t of [0, 0.35, 0.65, 1]) {
      const st = eng.evaluate(def.id, {}, t)
      updatePilo(ctx, st, dirtyAll)
      const fs = piloDebug().fs
      for (const f of L.follicles) {
        if (!fs.present[f.index]) continue
        const p = ctx.anchors.get(`${f.id}.orifice`)
        const zTop = layerStack(f.orifice[0], f.orifice[1], st).zTop
        // the core zTop includes every follicle's papule (neighbours overlap < 4 um, SPEC-ERRATA WP3-6)
        const err = Math.abs(p[2] - zTop)
        maxLift = Math.max(maxLift, Math.abs(p[2] - f.orifice[2]))
        if (err > worst) {
          worst = err
          worstAt = `${def.id} t ${t} ${f.id}`
        }
      }
    }
  }
  updatePilo(ctx, base, dirtyAll)
  notes.push(`orifices follow the live surface in every scenario: largest lift ${fmt(maxLift)} mm, worst error ${fmt(worst * 1000, 2)} um (${worstAt})`)
  check('every orifice sits on the live skin surface in all 17 scenarios (t 0 / 0.35 / 0.65 / 1, <= 5 um)', worst <= 0.005, `${fmt(worst * 1000, 2)} um at ${worstAt}`)
  // folliculitis 48 h: F01 orifice on the dome top, canal stretched, the deep follicle unmoved
  const st = eng.evaluate('cond-folliculitis', {}, Math.log1p(16) / Math.log1p(80))
  updatePilo(ctx, st, dirtyAll)
  const o1 = ctx.anchors.get('F01.orifice')
  const b1 = ctx.anchors.get('F01.bulb')
  check('folliculitis 48 h: F01 orifice raised onto the 250 um dome', o1[2] - L.follicles[1].orifice[2] > 0.2, fmt(o1[2] - L.follicles[1].orifice[2]))
  const [rootX, rootY, rootZ] = P.models[1].axis(P.models[1].tBulb)
  check('folliculitis 48 h: F01 bulb (below the dermis) unmoved', Math.abs(b1[2] - remapDepth(rootZ, 3.5, rootX, rootY)) < 0.005, fmt(b1[2] - P.models[1].axis(P.models[1].tBulb)[2]))
  // hypodermis slider: a bulb in the top of the SAT keeps its fractional position in the SAT (remapDepth)
  const s2 = cloneState(base)
  s2.settings.hypodermisMm = 2
  updatePilo(ctx, finalizeState(s2), dirtyAll)
  const bz = ctx.anchors.get('F01.bulb')[2]
  const want = remapDepth(rootZ, 2, rootX, rootY)
  check('hypodermis 2 mm: F01 bulb moves with the SAT (remapDepth)', Math.abs(bz - want) < 0.01, `${fmt(bz)} vs ${fmt(want)}`)
  updatePilo(ctx, base, dirtyAll)
}

// ---- 5 (Node part): shader colours equal the palette -------------------------------------------
const hc = hairColours()
const pal = { uHairRoot: 'hairRoot', uHairMid: 'hairMid', uHairTip: 'hairTip', uHairVellus: 'hairVellus', uHairGlint: 'hairGlint', uHairTrt: 'hairGlintTrt' }
const hu = P.hairUniforms
for (const [u, key] of Object.entries(pal)) {
  const want = linearRgb(key)
  check(`5 ${u} = palette ${key} ${LIVING[key].hex}`, hu[u].value.every((v, i) => near(v, want[i], 1e-12)) && hc[u].every((v, i) => near(v, want[i], 1e-12)))
}
check('5 vellus alpha inside the palette 0.35-0.5', hu.uHairAlpha.value[0] >= 0.35 && hu.uHairAlpha.value[0] <= 0.5)

// ---- code hygiene: GLSL prefix, no Math.random / Date.now, no literal hex, cache keys --------------
const own = ['index.js', 'hair-shaft.js', 'follicle.js', 'sebaceous.js', 'arrector.js', 'palisade.js', 'hair-state.js', 'glsl/hair.glsl.js'].map((f) => join(ROOT, 'src/anatomy/pilo', f))
for (const file of own) {
  const src = readFileSync(file, 'utf8')
  const code = src.replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '')
  check(`hygiene ${file.split('/').slice(-2).join('/')}: no Math.random / Date.now`, !/Math\.random|Date\.now/.test(code))
  check(`hygiene ${file.split('/').slice(-2).join('/')}: no literal colour`, !/['"]#[0-9a-fA-F]{6}['"]/.test(code))
}
const glsl = [PILO_POSE_GLSL, HAIR_VERT, HAIR_FRAG, HAIR_DEPTH_FRAG, followerVsDecl(true), FOLLICLE_VS_BEGIN, FOLLICLE_FS_COLOR, LENS_VS_BEGIN].join('\n')
const fnNames = [...glsl.matchAll(/^\s*(?:float|vec[234]|int|bool|void|mat[34])\s+([A-Za-z_]\w*)\s*\(/gm)].map((m) => m[1]).filter((n) => n !== 'main')
check('GLSL functions carry the sdp_ prefix', fnNames.length > 0 && fnNames.every((n) => n.startsWith('sdp_')), fnNames.filter((n) => !n.startsWith('sdp_')).join(','))
const uniNames = [...glsl.matchAll(/uniform\s+(?:(?:lowp|mediump|highp)\s+)?\w+\s+(\w+)/g)].map((m) => m[1])
check('GLSL uniforms are WP3-owned (uSdp*/uHair*) or the shared uMmPerPx', uniNames.every((n) => /^uSdp|^uHair|^uMmPerPx$/.test(n)), uniNames.filter((n) => !/^uSdp|^uHair|^uMmPerPx$/.test(n)).join(','))
for (const mesh of P.meshes) {
  const mat = mesh.material
  if (mat.onBeforeCompile && mat.onBeforeCompile.toString() !== '() => {}' && !mat.isShaderMaterial) {
    check(`${mesh.name}: onBeforeCompile sets customProgramCacheKey`, /sdp-/.test(mat.customProgramCacheKey()))
  }
}
const triangles = P.meshes.reduce((a, m) => a + m.geometry.index.count / 3, 0)
const l0 = P.meshes.filter((m) => m.layers.mask === 1).reduce((a, m) => a + m.geometry.index.count / 3, 0)
notes.push(`triangles: ${triangles} total, L0 (Block view) ${l0}; draw calls 7 (contents + lenses only while a scenario fills a canal)`)

// ---------------------------------------------------------------------------------------------
// browser checks

const argv = process.argv.slice(2)
const bi = argv.indexOf('--browser')
if (bi >= 0) await browserChecks(argv[bi + 1], Number(argv[argv.indexOf('--port') + 1] || 4703))

for (const n of notes) console.log(`note  ${n}`)
console.log(`\ncheck-wp3: ${passed} passed, ${failures.length} failed`)
for (const f of failures) console.log(`FAIL  ${f}`)
process.exit(failures.length ? 1 : 0)

// ---------------------------------------------------------------------------------------------

/** Minimal PNG decoder (8-bit RGB/RGBA, non-interlaced; node:zlib only). */
function decodePng(buf) {
  let p = 8
  let w = 0
  let h = 0
  let ct = 0
  const idat = []
  while (p < buf.length) {
    const n = buf.readUInt32BE(p)
    const type = buf.toString('ascii', p + 4, p + 8)
    const data = buf.subarray(p + 8, p + 8 + n)
    if (type === 'IHDR') {
      w = data.readUInt32BE(0)
      h = data.readUInt32BE(4)
      ct = data[9]
    } else if (type === 'IDAT') idat.push(data)
    p += 12 + n
  }
  const bpp = ct === 6 ? 4 : 3
  const raw = inflateSync(Buffer.concat(idat))
  const out = Buffer.alloc(w * h * bpp)
  const stride = w * bpp
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)]
    for (let x = 0; x < stride; x++) {
      const v = raw[y * (stride + 1) + 1 + x]
      const a = x >= bpp ? out[y * stride + x - bpp] : 0
      const b = y > 0 ? out[(y - 1) * stride + x] : 0
      const c = x >= bpp && y > 0 ? out[(y - 1) * stride + x - bpp] : 0
      let r = v
      if (f === 1) r = v + a
      else if (f === 2) r = v + b
      else if (f === 3) r = v + ((a + b) >> 1)
      else if (f === 4) {
        const pa = Math.abs(b - c)
        const pb = Math.abs(a - c)
        const pc = Math.abs(a + b - 2 * c)
        r = v + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c)
      }
      out[y * stride + x] = r & 255
    }
  }
  return { w, h, bpp, data: out }
}

async function browserChecks(buildDir, port) {
  if (!buildDir) {
    check('browser: build dir given', false, 'usage: --browser <buildDir>')
    return
  }
  const { serve } = await import('./serve.mjs')
  let pw
  try {
    const groot = execSync('npm root -g', { encoding: 'utf8' }).trim()
    pw = await import(pathToFileURL(join(groot, 'playwright', 'index.mjs')).href)
  } catch {
    pw = await import('playwright')
  }
  const server = await serve(buildDir, { port })
  const browser = await pw.chromium.launch()
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
  const errors = []
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('request', (r) => {
    if (!r.url().startsWith(server.url) && !r.url().startsWith('data:')) errors.push(`external request ${r.url()}`)
  })
  try {
    // ?debug=core exposes ctx (testapi.js); it also adds WP1's debug block, which does not affect these checks
    await page.goto(`${server.url}?debug=core`)
    await page.waitForFunction(() => window.__skin && window.__skin.ready === true, null, { timeout: 180000 })
    const settle = () => page.evaluate(() => window.__skin.settle())
    await page.evaluate(() => {
      window.__wp3 = { notices: [] }
      window.__skin.ctx.bus.on('truescale:notice', (e) => window.__wp3.notices.push(e))
    })
    const inv = await page.evaluate(() => window.__skin.inventory({ source: 'built' }))
    for (const k of ['follicles', 'follicleAnagenT', 'follicleCatagenT', 'follicleTelogenT', 'follicleAnagenV', 'follicleTelogenV', 'hairShafts', 'hairShaftsTerminal', 'hairShaftsVellus', 'sebaceousGlands', 'arrectorPili', 'palisades']) {
      check(`browser inventory ${k}`, inv[k] === EXPECTED_INVENTORY[k], `${inv[k]}`)
    }
    const uni = await page.evaluate(() => {
      const u = window.__skin.ctx.scene.getObjectByName('pilo').userData.pilo.debug().hairUniforms
      return Object.fromEntries(['uHairRoot', 'uHairMid', 'uHairTip', 'uHairVellus', 'uHairGlint', 'uHairTrt'].map((k) => [k, [...u[k].value]]))
    })
    for (const [u, key] of Object.entries(pal)) {
      const want = linearRgb(key)
      check(`browser 5 ${u} = palette ${key}`, uni[u].every((v, i) => near(v, want[i], 1e-6)))
    }
    // ---- Block preset: hairs vs hairs hidden (via the Cell preset, so the notice is seen switching on) ----
    await page.evaluate(() => window.__skin.preset('cell'))
    await settle()
    await page.evaluate(() => window.__skin.preset('block'))
    await settle()
    // counted from here: the first visit to the Cell preset may compile another package's lazily created program
    const programs0 = await page.evaluate(() => window.__skin.programs())
    const shot = async () => decodePng(await page.screenshot())
    const A = await shot()
    const hideHair = (on) => page.evaluate((on) => {
      const ctx = window.__skin.ctx
      const C = ctx.scene.getObjectByName('pilo').userData.pilo.debug().uniforms.uSdpFolC.value
      window.__wp3.saved = window.__wp3.saved ?? Float32Array.from(C)
      for (let i = 0; i < 30; i++) C[i * 4 + 3] = on ? 0 : window.__wp3.saved[i * 4 + 3]
    }, on)
    await hideHair(true)
    await page.evaluate(() => window.__skin.frame(2))
    const B = await shot()
    await hideHair(false)
    await page.evaluate(() => window.__skin.frame(2))
    let hairPx = 0
    let onSkin = 0
    let lighter = 0
    let sumA = 0
    let sumB = 0
    const lum = (d, i) => 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]
    for (let i = 0; i < A.data.length; i += A.bpp) {
      const diff = Math.abs(A.data[i] - B.data[i]) + Math.abs(A.data[i + 1] - B.data[i + 1]) + Math.abs(A.data[i + 2] - B.data[i + 2])
      if (diff < 12) continue
      hairPx++
      const lb = lum(B.data, i)
      if (lb > 90) {
        // behind the hair is skin (the background gradient is darker than 60)
        onSkin++
        sumA += lum(A.data, i)
        sumB += lb
        if (lum(A.data, i) > lb) lighter++
      }
    }
    notes.push(`Block preset: ${hairPx} hair pixels, ${onSkin} over the skin; mean luminance there ${fmt(sumA / Math.max(1, onSkin), 1)} with hair vs ${fmt(sumB / Math.max(1, onSkin), 1)} without; ${fmt((100 * lighter) / Math.max(1, onSkin), 1)} % lighter`)
    check('browser 5 hairs visible at the Block preset', hairPx > 400, `${hairPx} px`)
    check('browser 5 hairs lighter than the skin behind them (glint / back-scatter, not a darker albedo)', onSkin > 50 && sumA > sumB && lighter / onSkin > 0.6)
    const n1 = await page.evaluate(() => window.__wp3.notices.filter((e) => e.source === 'hair').slice(-1)[0] ?? null)
    const dom = await page.evaluate(() => {
      const el = document.getElementById('notice-truescale')
      return el ? { text: el.textContent, shown: !el.hidden && getComputedStyle(el).display !== 'none' } : null
    })
    check('browser true-scale notice active at Block (hair < 1 px)', n1 && n1.active === true && /0\.045 mm/.test(n1.text), JSON.stringify(n1))
    notes.push(`#notice-truescale at Block: ${JSON.stringify(dom)}`)
    // ---- goosebump purity of the rendered image ----
    const setApm = (apm) => page.evaluate((apm) => {
      const ctx = window.__skin.ctx
      const s = JSON.parse(JSON.stringify(ctx.state))
      s.zones[0].fields.hair.apm = apm
      ctx.bus.emit('state:changed', { state: s, dirty: { zones: ['Z0'], hair: true, follicle: false, settings: false, overrides: false, any: true } })
    }, apm)
    await page.evaluate(() => window.__skin.view({ target: 'F01.orifice', dir: [0.35, -0.9, 0.25], H: 3 }))
    await settle()
    const g0 = await page.screenshot()
    await setApm(1)
    await page.evaluate(() => window.__skin.frame(2))
    const g1 = await page.screenshot()
    await setApm(0)
    await page.evaluate(() => window.__skin.frame(2))
    const g2 = await page.screenshot()
    check('browser 4 goosebump changes the image', !g0.equals(g1))
    check('browser 4 apm 0 -> 1 -> 0 gives the identical image', g0.equals(g2))
    // ---- pick a hair ----
    const hit = await page.evaluate(async () => {
      const ctx = window.__skin.ctx
      await window.__skin.view({ target: 'F01.shaft@3', dir: [-0.3, -0.9, 0.3], H: 1.5 })
      await window.__skin.frame(2)
      const p = ctx.anchors.get('F01.shaft@3')
      const v = ctx.viewports.main
      const q = { x: p[0], y: p[1], z: p[2] }
      const cam = v.camera
      cam.updateMatrixWorld()
      const e = cam.matrixWorldInverse.elements
      const x = e[0] * q.x + e[4] * q.y + e[8] * q.z + e[12]
      const y = e[1] * q.x + e[5] * q.y + e[9] * q.z + e[13]
      const z = e[2] * q.x + e[6] * q.y + e[10] * q.z + e[14]
      const pe = cam.projectionMatrix.elements
      const cx = (pe[0] * x + pe[8] * z) / -z
      const cy = (pe[5] * y + pe[9] * z) / -z
      const r = ctx.host.getBoundingClientRect()
      return window.__skin.pick(r.left + v.rect.x + ((cx + 1) / 2) * v.rect.w, r.top + v.rect.y + ((1 - cy) / 2) * v.rect.h)
    })
    check('browser pick on a hair returns F01.shaft (provider WP3)', hit && hit.structureId === 'F01.shaft' && hit.provider === 'WP3', JSON.stringify(hit))
    // ---- Cell preset: notice off ----
    await page.evaluate(() => window.__skin.preset('cell'))
    await settle()
    const n2 = await page.evaluate(() => window.__wp3.notices.filter((e) => e.source === 'hair').slice(-1)[0] ?? null)
    check('browser true-scale notice off at the Cell preset', n2 && n2.active === false, JSON.stringify(n2))
    const programs1 = await page.evaluate(() => window.__skin.programs())
    check('browser no program compiled by hair / follicle state changes', programs1 === programs0, `${programs0} -> ${programs1}`)
    check('browser no console errors / external requests', errors.length === 0, errors.slice(0, 3).join(' | '))
  } finally {
    await browser.close()
    server.close()
  }
}
