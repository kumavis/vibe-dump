// tools/check-wp7.mjs — WP7 acceptance checks for the six condition scenarios (SPEC §4.2, §6 WP7; WP6 items 1-4).
// Pure Node: createEngine + createHeadlessContext. Run: node tools/check-wp7.mjs  (exit 1 on any failure).
//
//  1. Every §4.2 keyframe value (transcribed below) is reproduced at its time (exact sec via update, and through
//     the engine at the clock's t within 5 %); every §4.2 caption appears verbatim in the keyframes.
//  2. Purity / determinism: 200 seeded times in shuffled order equal the sorted evaluation; same t -> identical hash;
//     scrubbing 0 -> 1 -> 0 equals a fresh evaluation; every variant combination evaluates.
//  3. Contract: every field `update` writes exists in FIELDS and lies in its range BEFORE finalize clamps; masks,
//     particles and gauges are well formed; captions <= 18 words, caveats <= 30 words, sources in Appendix A,
//     every §3.4 label registered; enter + pose + exit leaves no label, pin, anchor, prop or particle behind.
//  4. Histopathology magnitudes (§2.8 / §4.2 / diseases.md): psoriasis acanthosis, plate and loops; hyphae inside
//     the SC; intraepidermal vesicles; AK bm intact until invasion; SCC and Breslow depth rules; AJCC T categories.

import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import {
  createEngine, makeEnv, resolveVariants, clockOf, keyframesOf, applyKeyframeMeta,
} from '../src/core/engine.js'
import { createHeadlessContext } from '../src/core/headless.js'
import { SCENARIOS, registerAll } from '../src/scenarios/index.js'
import { baselineState, finalizeState, hashState, stableStringify } from '../src/core/state.js'
import { FIELDS_BY_PATH, PARTICLE_NAMES, ZONE_MASK_NAMES, ZONE_PROFILE_NAMES, LOD } from '../src/core/contract.js'
import { getPath } from '../src/core/fields.js'
import { layerStack, surfaceHeight } from '../src/core/layers.js'
import { sampleTissue } from '../src/core/zones.js'
import { getLayout, follicleIndex } from '../src/core/layout.js'
import { WEEK, DAY, HOUR, MONTH, YEAR } from '../src/core/timeline-math.js'
import { mulberry32 } from '../src/core/rng.js'
import { val, DERIVED } from '../src/data/anatomy.js'
import { SOURCES } from '../src/data/sources.js'
import { ajccT, WP7_LABEL_IDS } from '../src/scenarios/cond-shared.js'
import { ringRadiusMm } from '../src/scenarios/cond-tinea.js'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const SPEC = readFileSync(join(ROOT, 'research/SPEC.md'), 'utf8')
const ENV = makeEnv()
const W = WEEK
const D = DAY
const H = HOUR
const MO = MONTH
const Y = YEAR

// ---------------------------------------------------------------------------------------------
// harness

let passed = 0
const failures = []
function check(name, ok, detail = '') {
  if (ok) passed++
  else failures.push(`${name}${detail ? ` -- ${detail}` : ''}`)
  return ok
}
const near = (a, b, rel = 0.05, abs = 1e-6) => typeof a === 'number' && Math.abs(a - b) <= Math.max(abs, rel * Math.abs(b))
const words = (s) => s.trim().split(/\s+/).filter(Boolean).length

const DEFS = SCENARIOS.filter((d) => d.id.startsWith('cond-'))
const DEF = Object.fromEntries(DEFS.map((d) => [d.id, d]))
const WP7_IDS = ['cond-psoriasis', 'cond-contact-dermatitis', 'cond-tinea', 'cond-folliculitis', 'cond-ak-scc', 'cond-melanoma']
check('six WP7 scenario modules', stableStringify(DEFS.map((d) => d.id)) === stableStringify(WP7_IDS))

const engine = createEngine({})
registerAll(engine)

/** All variant combinations of a def (resolved, so `when` is honoured). */
function combos(def) {
  let acc = [{}]
  for (const v of def.variants ?? []) acc = acc.flatMap((a) => v.options.map((o) => ({ ...a, [v.key]: o.value })))
  const seen = new Map()
  for (const c of acc) seen.set(stableStringify(resolveVariants(def, c)), resolveVariants(def, c))
  return [...seen.values()]
}

/** Evaluate exactly at `sec` (update + keyframe meta + finalize), bypassing the t <-> sec mapping. */
function atSec(def, variants, sec, raw = false) {
  const vars = resolveVariants(def, variants)
  const s = baselineState()
  s.clock = { t: 0, sec, label: '' }
  def.update(s, sec, ENV, vars)
  if (raw) return s
  applyKeyframeMeta(s, keyframesOf(def, vars), sec)
  return finalizeState(s)
}
const zoneOf = (s, id) => s.zones.find((z) => z.id === id)

// ---------------------------------------------------------------------------------------------
// 1. §4.2 keyframe tables, transcribed. E(id, variants, sec, zone, { path: value }, { mask })

const EXPECT = []
const E = (id, variants, sec, zone, values, extra = {}) => EXPECT.push({ id, variants, sec, zone, values, ...extra })

// §4.2.1 psoriasis (Z1 = half x < 1.0, feather 0.3, plateau)
const PSO_MASK = { mask: { kind: 'half', axis: 'x', sign: -1, offset: 1.0 }, feather: 0.3, profile: 'plateau' }
E('cond-psoriasis', {}, 0, 'Z1', { 'dermis.infiltrate.lymph': 0.2 }, PSO_MASK)
E('cond-psoriasis', {}, 1 * W, 'Z1', { 'vessels.lumen': 1.6, 'surface.erythema': 0.2 })
E('cond-psoriasis', {}, 4 * W, 'Z1', {
  'epi.viableUm': 110, 'dej.halfAmpUm': 60, 'dej.regularity': 0.6, 'epi.granularLayers': 1.5, 'sc.parakeratosis': 0.5,
  'epi.neutroSC': 8, 'epi.transitDays': 10, 'epi.mitosis': 4, 'epi.prolifLayers': 2, 'vessels.lumen': 2.2, 'vessels.loopHeight': 2.5,
})
const PSO_W8 = {
  'epi.viableUm': 150, 'dej.halfAmpUm': 125, 'dej.regularity': 1.0, 'epi.granularLayers': 0, 'sc.parakeratosis': 1,
  'sc.thicknessUm': 60, 'surface.scale': 0.9, 'surface.scaleKind': 'silvery', 'surface.extraElevUm': 300, 'surface.elevDermal': 0,
  'epi.neutroSC': 20, 'epi.kogoj': 0.3, 'epi.transitDays': 4, 'epi.mitosis': 10, 'epi.prolifLayers': 3, 'vessels.lumen': 3.3,
  'vessels.loopHeight': 5, 'vessels.tortuosity': 1, 'surface.erythema': 0.75,
}
for (const course of ['treated', 'untreated']) {
  E('cond-psoriasis', { course }, 8 * W, 'Z1', PSO_W8)
  E('cond-psoriasis', { course }, 13.9 * W, 'Z1', PSO_W8) // the race segment shows the untreated week-8 plaque
}
E('cond-psoriasis', { course: 'untreated' }, 28 * W, 'Z1', PSO_W8) // untreated holds week 8 to week 28
E('cond-psoriasis', { scrape: 'on' }, 8 * W, 'Z2', { 'vessels.auspitz': 1, 'surface.scale': 0, 'surface.extraElevUm': 0 }, { mask: { kind: 'disc', c: [-2, 0], r: 1 } })
E('cond-psoriasis', {}, 14 * W, 'Z1', { 'epi.neutroSC': 0, 'epi.kogoj': 0, 'epi.viableUm': 150 })
E('cond-psoriasis', {}, 17 * W, 'Z1', { 'sc.parakeratosis': 0.2, 'epi.granularLayers': 2.5, 'surface.scale': 0.3 })
E('cond-psoriasis', {}, 22 * W, 'Z1', { 'epi.viableUm': 75, 'dej.halfAmpUm': 40, 'epi.transitDays': 25, 'epi.mitosis': 1.5 })
E('cond-psoriasis', {}, 28 * W, 'Z1', { 'vessels.lumen': 1.3, 'vessels.loopHeight': 1.3, 'surface.erythema': 0.15, 'surface.pigment.kind': 'hypopigment', 'surface.pigment.amount': 0.15 })

// §4.2.2 contact dermatitis (Z1 = band, w 3, feather 0.6, dome)
const ACD_MASK = { mask: { kind: 'band', a: [-5.5, -3.5], b: [5.5, 3.0], w: 3 }, feather: 0.6, profile: 'dome' }
E('cond-contact-dermatitis', {}, 0, 'Z1', { 'epi.langerhans': 1 }, ACD_MASK)
E('cond-contact-dermatitis', {}, 12 * H, 'Z1', { 'epi.langerhans': 0.7, 'dermis.infiltrate.lymph': 0.2, 'surface.erythema': 0 })
E('cond-contact-dermatitis', {}, 24 * H, 'Z1', { 'surface.erythema': 0.35, 'dermis.edema': 0.3, 'dermis.infiltrate.lymph': 0.5, 'vessels.lumen': 1.4 })
E('cond-contact-dermatitis', {}, 48 * H, 'Z1', { 'epi.spongiosis': 0.6, 'epi.microvesiclesPerMm2': 15, 'epi.microvesicleUm': 100, 'epi.lymphoExo': 300 })
E('cond-contact-dermatitis', {}, 72 * H, 'Z1', { 'surface.erythema': 0.8, 'epi.spongiosis': 0.9, 'surface.vesiclesPerCm2': 40, 'surface.vesicleMm': 1.5, 'dermis.infiltrate.eos': 0.2, 'sc.tewl': 18 })
E('cond-contact-dermatitis', {}, 5 * D, 'Z1', { 'surface.vesiclesPerCm2': 0, 'surface.crustUm': 100, 'surface.crustKind': 'serous', 'sc.parakeratosis': 0.3, 'epi.viableUm': 80, 'dermis.infiltrate.neut': 0.3 })
E('cond-contact-dermatitis', {}, 10 * D, 'Z1', { 'surface.erythema': 0.3, 'surface.scale': 0.3, 'surface.crustUm': 0, 'epi.spongiosis': 0.05 })
E('cond-contact-dermatitis', {}, 21 * D, 'Z1', { 'surface.erythema': 0.05, 'epi.viableUm': 57, 'surface.pigment.kind': 'pih', 'surface.pigment.amount': 0.15 })
E('cond-contact-dermatitis', { branch: 'chronic' }, 6 * MO, 'Z1', {
  'epi.viableUm': 180, 'sc.thicknessUm': 50, 'sc.compaction': 1, 'epi.granularLayers': 4, 'dermis.verticalStreaks': 1,
  'surface.reliefDepth': 2, 'surface.pigment.kind': 'pih', 'surface.pigment.amount': 0.3, 'dermis.infiltrate.lymph': 0.2,
}, ACD_MASK)

// §4.2.3 tinea (Z1 ring r = 9 + 2 weeks, w 3, feather 0.8; Z2 disc r - 1.5)
E('cond-tinea', {}, 0, 'Z0', { 'microbes.spores': 0.2 })
for (const wk of [3, 4.5, 6]) {
  const r = 9 + 2 * wk
  E('cond-tinea', {}, wk * W, 'Z1', {
    'microbes.hyphae': 1, 'epi.neutroSC': 6, 'epi.spongiosis': 0.2, 'surface.erythema': 0.55, 'surface.scale': 0.5,
    'surface.extraElevUm': 30, 'dermis.infiltrate.lymph': 0.3,
  }, { mask: { kind: 'ring', c: [-18, -8], r, w: 3 }, feather: 0.8 })
  E('cond-tinea', {}, wk * W, 'Z2', { 'surface.erythema': 0.1, 'surface.scale': 0.1, 'surface.pigment.kind': 'pih', 'surface.pigment.amount': 0.1 }, { mask: { kind: 'disc', c: [-18, -8], r: r - 1.5 } })
}
E('cond-tinea', { treatment: 'antifungal' }, 8 * W, 'Z1', { 'microbes.hyphae': 0.2, 'surface.erythema': 0.2, 'surface.scale': 0.2 }, { mask: { kind: 'ring', c: [-18, -8], r: 21, w: 3 } })
E('cond-tinea', { treatment: 'antifungal' }, 10 * W, 'Z1', { 'microbes.hyphae': 0, 'surface.erythema': 0.03 }, { mask: { kind: 'ring', c: [-18, -8], r: 21, w: 3 } })
E('cond-tinea', { treatment: 'steroid' }, 10 * W, 'Z1', { 'surface.erythema': 0.2, 'surface.scale': 0.15, 'microbes.hyphae': 1.5 }, { mask: { kind: 'ring', c: [-18, -8], r: 29, w: 5 } })
E('cond-tinea', { treatment: 'none' }, 10 * W, 'Z1', { 'microbes.hyphae': 1, 'surface.erythema': 0.55 }, { mask: { kind: 'ring', c: [-18, -8], r: 29, w: 3 } })

// §4.2.4 folliculitis (Z1 follicles F01 F02 F08 F11, r 1.5, dome)
const FOL_IDS = ['F01', 'F02', 'F08', 'F11']
E('cond-folliculitis', {}, 0, 'Z1', { 'microbes.sAureus': 0.5, 'follicle.ids': FOL_IDS }, { mask: { kind: 'follicles', ids: FOL_IDS, r: 1.5 }, profile: 'dome' })
E('cond-folliculitis', {}, 18 * H, 'Z1', { 'follicle.halo': 0.6, 'surface.erythema': 0.4, 'dermis.infiltrate.neut': 0.5 })
E('cond-folliculitis', {}, 48 * H, 'Z1', { 'follicle.pustule': 1, 'surface.extraElevUm': 250, 'dermis.infiltrate.neut': 1 })
E('cond-folliculitis', {}, 6 * D, 'Z1', { 'follicle.pustule': 0.2, 'surface.crustUm': 80, 'surface.erythema': 0.2 })
E('cond-folliculitis', {}, 10 * D, 'Z1', { 'follicle.pustule': 0, 'surface.crustUm': 0, 'surface.pigment.kind': 'pih', 'surface.pigment.amount': 0.15, 'hair.present': 1 })

// §4.2.5 AK -> SCC (Z0 photoaged; Z1 blob (0.8, -1.2), r 2.5 -> 4, irregularity 0.15)
const AK_Z0 = { 'dermis.elastosis': 0.7, 'dermis.grenzUm': 60, 'dermis.collagen': 0.75, 'vessels.telangiectasia': 0.4 }
const akMask = (r) => ({ mask: { kind: 'blob', c: [0.8, -1.2], r, irregularity: 0.15 } })
E('cond-ak-scc', {}, 0, 'Z0', AK_Z0)
E('cond-ak-scc', {}, 2 * Y, 'Z1', { ...AK_Z0, 'epi.atypia': 0.33, 'sc.parakeratosis': 0.7, 'surface.scale': 0.5, 'surface.scaleKind': 'adherent', 'surface.erythema': 0.35, 'epi.viableUm': 75, 'dermis.infiltrate.lymph': 0.2, 'epi.bm': 1, 'tumour.kind': 'ak' }, akMask(2.5))
E('cond-ak-scc', {}, 5 * Y, 'Z1', { 'epi.atypia': 0.8, 'epi.viableUm': 110, 'surface.scale': 0.7, 'epi.bm': 1 })
E('cond-ak-scc', {}, 7 * Y, 'Z1', { 'epi.atypia': 1, 'tumour.radiusMm': 4, 'epi.mitosis': 5, 'epi.bm': 1, 'tumour.depthMm': 0 }, akMask(4))
E('cond-ak-scc', {}, 8 * Y, 'Z1', {
  'epi.bm': 0.3, 'tumour.kind': 'scc', 'tumour.depthMm': 2.5, 'tumour.nests': 1, 'tumour.pearls': 1, 'tumour.exoUm': 1500,
  'tumour.ulcer': 0.3, 'dermis.infiltrate.lymph': 0.6, 'surface.extraElevUm': 1500, 'surface.elevDermal': 1,
})
const CRYO = { path: 'cryotherapy' }
E('cond-ak-scc', CRYO, 2 * Y, 'Z1', { 'surface.pallor': 1, 'epi.atypia': 0.33, 'epi.bm': 1 })
E('cond-ak-scc', CRYO, 2 * Y, 'Z2', { 'surface.pallor': 1 }, { mask: { kind: 'disc', c: [0.8, -1.2], r: 3.5 } })
E('cond-ak-scc', CRYO, 2 * Y + 1 * D, 'Z1', { 'surface.extraElevUm': 400, 'surface.elevDermal': 0, 'surface.elevBlister': 1, 'surface.erythema': 0.6, 'epi.bm': 1 })
E('cond-ak-scc', CRYO, 2 * Y + 21 * D, 'Z1', { 'epi.atypia': 0, 'surface.pigment.kind': 'hypopigment', 'surface.pigment.amount': 0.2, 'tumour.kind': 'none' })

// §4.2.6 melanoma / naevus (Z1 blob at (0, 0))
const NAEVUS = { lesion: 'naevus' }
E('cond-melanoma', NAEVUS, 10 * Y, 'Z1', { 'tumour.kind': 'naevus-j', 'tumour.radiusMm': 1, 'tumour.nests': 0.6, 'surface.pigment.kind': 'naevus', 'surface.pigment.amount': 0.6 }, { mask: { kind: 'blob', c: [0, 0], r: 1 } })
E('cond-melanoma', NAEVUS, 25 * Y, 'Z1', { 'tumour.kind': 'naevus-c', 'tumour.radiusMm': 2, 'tumour.depthMm': 0.4, 'tumour.maturation': 0.5, 'surface.extraElevUm': 150, 'surface.elevDermal': 1 })
E('cond-melanoma', NAEVUS, 50 * Y, 'Z1', { 'tumour.kind': 'naevus-d', 'tumour.depthMm': 0.6, 'tumour.maturation': 1, 'surface.pigment.amount': 0.3 })
E('cond-melanoma', {}, 0, 'Z1', { 'tumour.kind': 'melanoma', 'tumour.radiusMm': 3, 'tumour.depthMm': 0, 'tumour.pagetoid': 0.6, 'surface.pigment.kind': 'melanoma', 'surface.pigment.mottling': 0.8 }, { mask: { kind: 'blob', c: [0, 0], r: 3 } })
E('cond-melanoma', {}, 12 * MO, 'Z1', { 'tumour.depthMm': 0.6, 'tumour.radiusMm': 4 })
E('cond-melanoma', {}, 24 * MO, 'Z1', { 'tumour.depthMm': 1.5, 'tumour.exoUm': 200, 'tumour.mitoses': 1 })
E('cond-melanoma', {}, 24 * MO, 'Z2', { 'surface.extraElevUm': 200, 'surface.elevDermal': 1 })
E('cond-melanoma', {}, 36 * MO, 'Z1', { 'tumour.depthMm': 4.5, 'tumour.ulcer': 1, 'tumour.exoUm': 1500 })

const sameVal = (a, b) => (typeof b === 'number' ? near(a, b, 0.0, 1e-9) : stableStringify(a) === stableStringify(b))
for (const e of EXPECT) {
  const def = DEF[e.id]
  const tag = `${e.id} ${stableStringify(resolveVariants(def, e.variants))} @${(e.sec / (e.sec >= Y ? Y : e.sec >= MO ? MO : e.sec >= W ? W : e.sec >= D ? D : H)).toFixed(2)}`
  const s = atSec(def, e.variants, e.sec)
  const z = zoneOf(s, e.zone)
  if (!check(`${tag} zone ${e.zone} exists`, !!z)) continue
  for (const [path, v] of Object.entries(e.values)) {
    const got = getPath(z.fields, path)
    check(`${tag} ${e.zone}.${path} = ${JSON.stringify(v)}`, sameVal(got, v), `got ${JSON.stringify(got)}`)
  }
  if (e.mask) for (const [k, v] of Object.entries(e.mask)) check(`${tag} ${e.zone}.mask.${k}`, sameVal(z.mask[k], v), `got ${JSON.stringify(z.mask[k])}`)
  if (e.feather !== undefined) check(`${tag} ${e.zone}.feather`, near(z.feather, e.feather, 0, 1e-9), `got ${z.feather}`)
  if (e.profile !== undefined) check(`${tag} ${e.zone}.profile`, z.profile === e.profile, `got ${z.profile}`)
  // through the engine at the clock's t (numeric values within 5 %; steps at exactly this sec are skipped)
  const vars = resolveVariants(def, e.variants)
  const clock = clockOf(def, vars)
  const t = clock.toT(e.sec)
  const se = engine.evaluate(e.id, vars, t)
  check(`${tag} clock round trip`, near(se.clock.sec, e.sec, 1e-6, 1e-3), `sec ${se.clock.sec} vs ${e.sec}`)
  const ze = zoneOf(se, e.zone)
  for (const [path, v] of Object.entries(e.values)) {
    if (typeof v !== 'number' || (e.id === 'cond-psoriasis' && e.sec === 14 * W)) continue
    const got = getPath(ze?.fields ?? {}, path)
    check(`${tag} engine ${e.zone}.${path}`, near(got, v, 0.05, 1e-3), `got ${got}`)
  }
}

// Captions: every non-empty §4.2 caption appears verbatim in the keyframes of some variant.
function specCaptions(id) {
  const start = SPEC.indexOf(`\`${id}\``, SPEC.indexOf('### 4.2 Conditions'))
  const end = SPEC.indexOf('\n#### ', start + 1)
  const block = SPEC.slice(start, end < 0 ? undefined : end)
  const caps = []
  for (const line of block.split('\n')) {
    if (!line.startsWith('| ') || line.startsWith('|---') || /^\| t \|/.test(line)) continue
    const cells = line.split('|').slice(1, -1).map((c) => c.trim())
    const cap = cells[cells.length - 1]
    if (cap) caps.push(cap)
  }
  return caps
}
// SPEC captions amended by a QC decision (SPEC-ERRATA '## QC', scenario engineer): old -> new.
const CAPTION_AMENDMENTS = {
  'Same journey: 40 days in normal skin, 4 days in the plaque.': 'Same journey: 28 days in normal skin, 4 days in the plaque.', // QC F23
}
for (const def of DEFS) {
  const caps = new Set(combos(def).flatMap((v) => keyframesOf(def, v).map((k) => k.caption)))
  const want = specCaptions(def.id).map((c) => CAPTION_AMENDMENTS[c] ?? c)
  check(`${def.id} SPEC table parsed`, want.length >= 3, `${want.length} captions`)
  for (const c of want) check(`${def.id} caption "${c.slice(0, 40)}..."`, caps.has(c))
}

// ---------------------------------------------------------------------------------------------
// 2. purity and determinism; 3. contract

const APPENDIX = new Set([...SPEC.slice(SPEC.indexOf('## Appendix A')).matchAll(/^\| ([A-Za-z][A-Za-z0-9]*) \|/gm)].map((m) => m[1]).filter((x) => x !== 'id'))
const LABEL_ROWS = (() => {
  const s = SPEC.slice(SPEC.indexOf('### 3.4 Scenario-registered labels'), SPEC.indexOf('## 4. Scenario catalogue'))
  const out = {}
  for (const m of s.matchAll(/^\| ([a-z-]+) \| [^|]+ \| [^|]+ \| ([^|]+) \|$/gm)) out[m[1]] = m[2].split(',').map((x) => x.trim())
  return out
})()
check('Appendix A parsed', APPENDIX.size > 100, `${APPENDIX.size} ids`)

const REF_RE = /^(face:[+-]?[xy]:[xy]=-?[\d.]+:d=[\d.]+|surf:-?[\d.]+,-?[\d.]+|F\d\d\.[a-z]+(@[\d.]+)?|brick:[A-Za-z]+)$/
const validTarget = (t) => (Array.isArray(t) ? t.length === 3 && t.every(Number.isFinite) : typeof t === 'string' && REF_RE.test(t))
const validView = (v) => v === null || (v && validTarget(v.target) && v.H > 0 && Array.isArray(v.dir) && Math.abs(Math.hypot(...v.dir) - 1) < 0.05)

/** Walk raw TissueFields: every leaf must be a FIELDS row, of its kind, inside its range (pre-clamp). */
function walkFields(o, prefix, errs) {
  for (const k of Object.keys(o)) {
    const path = prefix ? `${prefix}.${k}` : k
    const v = o[k]
    const row = FIELDS_BY_PATH[path]
    if (row) {
      if (row.kind === 'num') {
        if (v === null && row.nullable) continue
        if (typeof v !== 'number' || !Number.isFinite(v)) errs.push(`${path} not finite (${v})`)
        else if (v < row.min - 1e-9 || v > row.max + 1e-9) errs.push(`${path} = ${v} outside [${row.min}, ${row.max}]`)
      } else if (row.kind === 'enum') {
        if (!row.values.includes(v)) errs.push(`${path} = '${v}' not an enum value`)
      } else if (row.kind === 'array') {
        if (!Array.isArray(v)) errs.push(`${path} not an array`)
      } else if (row.kind === 'bool' && typeof v !== 'boolean') errs.push(`${path} not boolean`)
    } else if (v && typeof v === 'object' && !Array.isArray(v)) walkFields(v, path, errs)
    else errs.push(`${path} is not a FIELDS leaf`)
  }
}

const rng = mulberry32(0x7e57)
const timing = {}
for (const def of DEFS) {
  // static def contract
  check(`${def.id} mode conditions`, def.mode === 'conditions')
  check(`${def.id} sources in Appendix A`, def.sources.length > 0 && def.sources.every((s) => APPENDIX.has(s)), def.sources.filter((s) => !APPENDIX.has(s)).join(','))
  if (Object.keys(SOURCES).length) check(`${def.id} sources in data/sources.js`, def.sources.every((s) => s in SOURCES))
  check(`${def.id} caveats present`, def.caveats.length > 0)
  for (const c of def.caveats) check(`${def.id} caveat <= 30 words`, words(c) <= 30, `${words(c)}: ${c}`)

  for (const variants of combos(def)) {
    const vtag = `${def.id} ${stableStringify(variants)}`
    const kfs = keyframesOf(def, variants)
    const clock = clockOf(def, variants)
    check(`${vtag} has keyframes`, kfs.length >= 2)
    check(`${vtag} keyframe with view`, kfs.some((k) => k.view))
    check(`${vtag} keyframe with magnifier`, kfs.some((k) => k.magnifier))
    for (const k of kfs) {
      check(`${vtag} kf ${k.label} caption <= 18 words`, typeof k.caption === 'string' && words(k.caption) <= 18, k.caption)
      check(`${vtag} kf ${k.label} inside the clock`, k.sec >= clock.startSec - 1e-6 && k.sec <= clock.endSec + 1e-6)
      if (k.view !== undefined) check(`${vtag} kf ${k.label} view`, validView(k.view), JSON.stringify(k.view))
      if (k.magnifier !== undefined) check(`${vtag} kf ${k.label} magnifier`, validView(k.magnifier), JSON.stringify(k.magnifier))
      if (k.overrides?.microtome) check(`${vtag} kf ${k.label} microtome`, ['x', 'y'].includes(k.overrides.microtome.axis) && Math.abs(k.overrides.microtome.pos) < 5)
    }

    // 200 seeded times: raw contract + hashes; shuffled evaluation equals sorted evaluation
    const ts = Array.from({ length: 200 }, () => rng())
    ts.push(0, 1, ...kfs.map((k) => clock.toT(k.sec)))
    const sorted = [...ts].sort((a, b) => a - b)
    const hashes = new Map()
    const t0 = performance.now()
    for (const t of sorted) hashes.set(t, hashState(engine.evaluate(def.id, variants, t)))
    timing[vtag] = (performance.now() - t0) / sorted.length
    const shuffled = [...ts].sort(() => rng() - 0.5)
    let same = true
    for (const t of shuffled) if (hashState(engine.evaluate(def.id, variants, t)) !== hashes.get(t)) same = false
    check(`${vtag} shuffled == sorted (purity)`, same)
    check(`${vtag} same t -> same hash`, hashState(engine.evaluate(def.id, variants, 0.4321)) === hashState(engine.evaluate(def.id, variants, 0.4321)))

    const errs = new Set()
    for (const t of sorted) {
      const sec = clock.toSec(t)
      const raw = atSec(def, variants, sec, true)
      const e = []
      check(`${vtag} zones <= 5, Z0 first`, raw.zones.length <= 5 && raw.zones[0].id === 'Z0' && raw.zones[0].mask.kind === 'all')
      for (const z of raw.zones) {
        walkFields(z.fields, '', e)
        if (!ZONE_MASK_NAMES.includes(z.mask.kind)) e.push(`${z.id} mask kind ${z.mask.kind}`)
        if (z.profile && !ZONE_PROFILE_NAMES.includes(z.profile)) e.push(`${z.id} profile ${z.profile}`)
        if (z.fields.tumour.kind !== 'none' && !['disc', 'blob'].includes(z.mask.kind)) e.push(`${z.id} tumour on a ${z.mask.kind} zone`)
      }
      for (const p of raw.particles) {
        if (!PARTICLE_NAMES.includes(p.kind)) e.push(`particle kind ${p.kind}`)
        if (!(p.rate > 0) || !(p.to >= p.from) || !Number.isInteger(p.seed)) e.push(`particle ${p.kind} rate/from/to/seed`)
        if (!['box', 'surface', 'follicle', 'wound', 'vessel'].includes(p.region?.kind)) e.push(`particle region ${p.region?.kind}`)
        if (p.region?.kind === 'follicle' && follicleIndex(p.region.id) < 0) e.push(`particle follicle ${p.region.id}`)
      }
      for (const g of raw.gauges) {
        if (!g.id || !g.label || typeof g.unit !== 'string' || !Number.isFinite(g.value) || !(g.max > g.min)) e.push(`gauge ${g.id} shape`)
        else if (g.value < g.min - 1e-9 || g.value > g.max + 1e-9) e.push(`gauge ${g.id} = ${g.value} outside [${g.min}, ${g.max}]`)
      }
      try {
        stableStringify(raw.props)
      } catch (err) {
        e.push(`props not JSON: ${err.message}`)
      }
      for (const x of e) errs.add(x)
    }
    check(`${vtag} raw fields/masks/particles/gauges valid at 200+ times`, errs.size === 0, [...errs].slice(0, 6).join('; '))

    // scrub 0 -> 1 -> 0 through a live engine equals a fresh evaluation at 0
    const eng = createEngine({})
    eng.setScenario(def.id, variants)
    const fresh = stableStringify(eng.state)
    for (const t of [0.13, 0.37, 0.61, 0.88, 1, 0.5, 0.2]) eng.setTime(t)
    eng.setTime(0)
    check(`${vtag} scrub 0 -> 1 -> 0 identical`, stableStringify(eng.state) === fresh)
  }
}
for (const [k, ms] of Object.entries(timing)) check(`${k} evaluation <= 2 ms (§5.13)`, ms <= 2, `${ms.toFixed(2)} ms`)

// Lifecycle: enter + pose + exit on a ctx (pose runs because headless = false), then switch away.
const registered = new Set()
for (const def of DEFS) {
  for (const variants of combos(def)) {
    const vtag = `${def.id} ${stableStringify(variants)}`
    const ctx = createHeadlessContext()
    ctx.headless = false // let the engine call pose() as in the browser
    const eng = createEngine({ ctx })
    registerAll(eng)
    const anchorsBefore = ctx.anchors.list().length
    eng.setScenario(def.id, variants)
    for (const t of [0.25, 0.5, 0.75, 1]) eng.setTime(t)
    const labels = ctx.labels.list()
    labels.forEach((id) => registered.add(`${def.id}:${id}`))
    check(`${vtag} labels registered`, labels.length > 0, labels.join(','))
    // plus the scenario-only chips on the measurement lines (QC UX-15)
    const LINE_CHIPS = ['ak-2mm-line', 'mel-t-lines']
    check(`${vtag} labels are §3.4 WP7 rows (or line chips)`, labels.every((id) => WP7_LABEL_IDS.includes(id) || LINE_CHIPS.includes(id)), labels.join(','))
    check(`${vtag} bricks pinned at magnifier targets`, ctx.micro.pins().length > 0)
    check(`${vtag} props on layers 4`, ctx.scenarioLayer.children.every((o) => o.layers.mask === 1 << LOD.PROPS))
    const st = eng.state
    eng.setScenario('anatomy-tour')
    check(`${vtag} exit: no labels left`, ctx.labels.list().length === 0, ctx.labels.list().join(','))
    check(`${vtag} exit: no pins left`, ctx.micro.pins().filter((p) => p.id !== 'anatomy-tour').length === 0)
    check(`${vtag} exit: no anchors left`, ctx.anchors.list().length === anchorsBefore)
    check(`${vtag} exit: scenario layer empty`, ctx.scenarioLayer.children.length === 0)
    check(`${vtag} exit: no leaks reported`, eng.leaks.length === 0, eng.leaks.join('; '))
    const wp7Kinds = new Set(st.particles.map((p) => `${p.kind}:${p.seed}`))
    check(`${vtag} exit: no WP7 particles in the next state`, !eng.state.particles.some((p) => wp7Kinds.has(`${p.kind}:${p.seed}`)))
  }
}
for (const [id, by] of Object.entries(LABEL_ROWS)) {
  for (const sid of by.filter((b) => WP7_IDS.includes(b))) check(`§3.4 label '${id}' registered by ${sid}`, registered.has(`${sid}:${id}`))
}
check('§3.4 table parsed', Object.keys(LABEL_ROWS).length >= 20)

// ---------------------------------------------------------------------------------------------
// 4. histopathology magnitudes and medical rules

const P = DEF['cond-psoriasis']
{
  const s = atSec(P, {}, 8 * W)
  const f = zoneOf(s, 'Z1').fields
  const viable0 = val('viableEpidermisUm')
  check('psoriasis wk8: regular rete (regularity 1)', f.dej.regularity === 1)
  check('psoriasis wk8: granular layer 0', f.epi.granularLayers === 0)
  check('psoriasis wk8: acanthosis ~2.6x living epidermis', near(f.epi.viableUm / viable0, 150 / 57, 1e-9) && f.epi.viableUm / viable0 > 2.5 && f.epi.viableUm / viable0 < 3)
  check('psoriasis wk8: suprapapillary plate 25 um', near(f.epi.viableUm - f.dej.halfAmpUm, 25, 0, 1e-9))
  check('psoriasis wk8: loop apex ~85 um below the scale surface', near(f.sc.thicknessUm + f.epi.viableUm - f.dej.halfAmpUm, 85, 0, 1e-9))
  check('psoriasis wk8: rete tips ~350 um below the SC surface (diseases §3.3)', near(f.sc.thicknessUm + f.epi.viableUm + f.dej.halfAmpUm, 350, 0.1))
  check('psoriasis wk8: loop lumen ~20 um (6 um x 3.3)', near(val('capillaryLumenUm') * f.vessels.lumen, 20, 0.05))
  // QC F23: the race's normal comparator is Weinstein & Van Scott's 28 d transit (diseases §0, §3.3), not the 40 d total turnover
  check('psoriasis: transit 28 d normal vs 4 d plaque', zoneOf(s, 'Z0').fields.epi.transitDays === 28 && f.epi.transitDays === 4)
  check('psoriasis wk8: raised ~0.4 mm', near((f.epi.viableUm - 57 + f.sc.thicknessUm - 18 + f.surface.extraElevUm) / 1000, 0.4, 0.15))
  // the layer stack follows: DEJ excursions stay within +/- halfAmpUm, and the rete really are ~125 um deep
  let lo = Infinity
  let hi = -Infinity
  for (let i = 0; i < 400; i++) {
    const x = -4.5 + (i % 20) * 0.2
    const y = -4.5 + Math.floor(i / 20) * 0.2
    const st = layerStack(x, y, s)
    lo = Math.min(lo, (st.dej - st.dejMid) * 1000)
    hi = Math.max(hi, (st.dej - st.dejMid) * 1000)
    if (i === 0) check('psoriasis wk8: layer stack SC + scale = 360 um', near((st.zTop - st.scBot) * 1000, 360, 1e-6))
  }
  check('psoriasis wk8: rete reach -125 um and papillae +125 um', lo >= -125.01 && lo < -110 && hi <= 125.01 && hi > 110, `${lo.toFixed(1)} .. ${hi.toFixed(1)}`)
  const race = s.props?.race ?? atSec(P, {}, 10 * W).props.race
  const sr = atSec(P, {}, race.from)
  const ps = sr.particles.filter((p) => p.kind === 'tagged-cell')
  check('psoriasis race: one tagged cell per zone', ps.length === 2 && ps.some((p) => p.zone === 'Z0') && ps.some((p) => p.zone === 'Z1'))
  for (const p of ps) {
    const zone = zoneOf(sr, p.zone).fields
    check(`psoriasis race ${p.zone}: ride time = transitDays (${zone.epi.transitDays} d)`, near((p.to - p.from) / D, zone.epi.transitDays, 1e-9))
  }
  check('psoriasis race: 28 vs 4 days (7x)', ps.length === 2 && near((ps[0].to - ps[0].from) / (ps[1].to - ps[1].from), 7, 1e-9))
  // QC F6: the tagged cells ride ON the radial face (sliced by it), so the section shows them; both done by week 14
  check('psoriasis race: tagged cells centred on the y = -5 face', ps.every((p) => near(0.5 * (p.region.min[1] + p.region.max[1]), -5, 0, 1e-9) && p.region.max[1] - p.region.min[1] <= 0.002))
  check('psoriasis race: both cells reach the surface before week 14', ps.every((p) => p.to <= 14 * W))
  const rv = atSec(P, {}, race.from)
  check('psoriasis race: the race view frames both cells (H <= 0.7, centred between them on the face)', rv.view?.H <= 0.7 && rv.view.target[0] === 1 && rv.view.target[1] === -5)
  check('psoriasis race: day counters for both cells', ['race-Z0', 'race-Z1'].every((id) => atSec(P, {}, race.from + 2 * D).gauges.some((g) => g.id === id && near(g.value, 2, 1e-9))))
  check('psoriasis race fits the chronic plaque (Z1 cell done before week 14)', ps.every((p) => p.zone !== 'Z1' || p.to <= 14 * W))
  const s28 = atSec(P, {}, 28 * W)
  check('psoriasis treated: capillaries last (lumen still > 1 at week 28 while neutrophils 0)', zoneOf(s28, 'Z1').fields.vessels.lumen > 1 && zoneOf(s28, 'Z1').fields.epi.neutroSC === 0)
  // reversal order: neutrophils -> parakeratosis -> granular layer -> acanthosis -> capillaries (diseases §3.4)
  const frac = (path, from, to) => (sec) => {
    const v = getPath(zoneOf(atSec(P, {}, sec), 'Z1').fields, path)
    return (from - v) / (from - to)
  }
  const done = (fn) => {
    for (let wk = 14; wk <= 28; wk += 0.25) if (fn(wk * W) >= 0.5) return wk
    return 99
  }
  const order = [done(frac('epi.neutroSC', 20, 0)), done(frac('sc.parakeratosis', 1, 0.2)), done(frac('epi.granularLayers', 0, 2.5)), done(frac('epi.viableUm', 150, 75)), done(frac('vessels.lumen', 3.3, 1.3))]
  check('psoriasis clearing order: neutrophils, parakeratosis, granular, acanthosis, capillaries', order.every((v, i) => i === 0 || v >= order[i - 1]), order.join(' <= '))
}

{
  // LEAD RESOLUTION LR-1 (WP7-R5): the cryo blister is a subepidermal serous cleft; the dermis stays put
  const AK = DEF['cond-ak-scc']
  const s = atSec(AK, { path: 'cryotherapy' }, 2 * Y + 1 * D)
  const st = layerStack(0.8, -1.2, s)
  const b0 = layerStack(0.8, -1.2, finalizeState(baselineState()))
  check('cryo +1 d: 400 um subepidermal cleft at the lesion centre (dej - dermTop)', near((st.dej - st.dermTop) * 1000, 400, 1e-6), ((st.dej - st.dermTop) * 1000).toFixed(3))
  check('cryo +1 d: dermis not lifted (papBot and dermis top as without the blister)', near(st.papBot, b0.papBot, 1e-9))
  const s21 = atSec(AK, { path: 'cryotherapy' }, 2 * Y + 21 * D)
  const t21 = layerStack(0.8, -1.2, s21)
  check('cryo +21 d: cleft gone (healed)', near(t21.dej, t21.dermTop, 1e-12))
}

const ACD = DEF['cond-contact-dermatitis']
for (const variants of combos(ACD)) {
  const clock = clockOf(ACD, variants)
  let ok = true
  for (let i = 0; i <= 60; i++) {
    const s = atSec(ACD, variants, clock.toSec(i / 60))
    for (const z of s.zones) if (z.fields.surface.elevDermal !== 0 || z.fields.epi.bm !== 1) ok = false
  }
  check(`contact ${variants.branch}: vesicles intraepidermal (no dermal lift, BM intact)`, ok)
}
{
  const s = atSec(ACD, {}, 72 * H)
  const f = zoneOf(s, 'Z1').fields
  check('contact 72 h: microvesicles 100 um within 50-200 um (diseases §2.3)', f.epi.microvesicleUm >= 50 && f.epi.microvesicleUm <= 200)
  check('contact 72 h: TEWL 3x normal', near(f.sc.tewl / val('tewlGPerM2H'), 3, 1e-9))
  check('contact acute: serous (not honey) crust', zoneOf(atSec(ACD, {}, 5 * D), 'Z1').fields.surface.crustKind === 'serous')
  check('contact chronic: lichenified epidermis 180 um, SC 50 um (layers consistent)', (() => {
    const g = zoneOf(atSec(ACD, { branch: 'chronic' }, 6 * MO), 'Z1').fields
    return g.epi.viableUm === 180 && g.sc.thicknessUm === 50 && near(g.sc.thicknessUm / g.sc.layers, DERIVED.corneocytePitchUm, 0.05)
  })())
  check('contact info card says a single contact never becomes chronic', ACD.caveats.some((c) => /single .*never becomes chronic/i.test(c)))
}

const TIN = DEF['cond-tinea']
for (const variants of combos(TIN)) {
  const clock = clockOf(TIN, variants)
  const errs = []
  for (let i = 0; i <= 40; i++) {
    const sec = clock.toSec(i / 40)
    const s = atSec(TIN, variants, sec)
    const g = s.gauges.find((x) => x.id === 'hyphae-depth')
    const r = ringRadiusMm(sec, variants.treatment)
    if (!near(zoneOf(s, 'Z1').mask.r, r, 0, 1e-9)) errs.push(`ring r at ${sec / W} wk`)
    // the deepest hypha is inside the stratum corneum (+ its scale) everywhere it exists in the block
    for (let k = 0; k < 64; k++) {
      const x = -4.9 + (k % 8) * 1.4
      const y = -4.9 + Math.floor(k / 8) * 1.4
      const f = sampleTissue(s, x, y)
      if (f.microbes.hyphae <= 0.01) continue
      const st = layerStack(x, y, s)
      if (g.value / 1000 > st.zTop - st.scBot + 1e-9) errs.push(`hyphae below scBot at (${x},${y})`)
      if (g.value >= val('capillaryApexDepthUm')) errs.push('hyphae depth reaches the capillaries')
      if (f.epi.atypia || f.tumour.kind !== 'none' || f.epi.bm !== 1) errs.push('dermal/living change in tinea')
    }
  }
  check(`tinea ${variants.treatment}: hyphae never below scBot; ring kinematics`, errs.length === 0, errs.slice(0, 4).join('; '))
}
{
  // week 2: the ring edge touches the block corner but nothing shows yet (incubation, no host reaction)
  const s = atSec(TIN, {}, 2 * W)
  let maxE = 0
  for (let k = 0; k < 121; k++) maxE = Math.max(maxE, sampleTissue(s, -5 + (k % 11), -5 + Math.floor(k / 11)).surface.erythema)
  check('tinea week 2: nothing visible in the block', maxE === 0)
  check('tinea antifungal: ring frozen at 21 mm from week 6', ringRadiusMm(6 * W, 'antifungal') === 21 && ringRadiusMm(10 * W, 'antifungal') === 21)
  check('tinea steroid: ring 5 mm wide and still growing at week 10', zoneOf(atSec(TIN, { treatment: 'steroid' }, 10 * W), 'Z1').mask.w === 5 && ringRadiusMm(10 * W, 'steroid') === 29)
}

const FOL = DEF['cond-folliculitis']
{
  const s = atSec(FOL, {}, 48 * H)
  const L = getLayout()
  const o = L.follicles[1].orifice
  const peak = sampleTissue(s, o[0], o[1]).surface.extraElevUm
  // half height 0.75 mm from the orifice -> 1.5 mm pustule; probe away from the other follicles of the set
  const half = sampleTissue(s, o[0], o[1] + 0.75).surface.extraElevUm
  check('folliculitis 48 h: dome 250 um at the orifice', near(peak, 250, 1e-6))
  check('folliculitis 48 h: dome half height at 0.75 mm (1.5 mm pustule)', near(half, 125, 0.1), `${half.toFixed(1)}`)
  check('folliculitis: halo disc 3 mm (r 1.5)', zoneOf(s, 'Z1').mask.r * 2 === 3)
  let ok = true
  for (const f of L.follicles) {
    const t = sampleTissue(s, f.orifice[0], f.orifice[1])
    if (t.hair.present !== 1) ok = false
    if (!FOL_IDS.includes(f.id) && t.follicle.ids.includes(f.id)) ok = false
  }
  check('folliculitis: follicles survive (hair present) and only F01/F02/F08/F11 are involved', ok)
}

const AK = DEF['cond-ak-scc']
{
  for (const [variants, secs] of [[{}, [0, 2 * Y, 5 * Y, 7 * Y]], [CRYO, [0, 2 * Y, 2 * Y + 1 * D, 2 * Y + 21 * D]]]) {
    for (const sec of secs) check(`AK ${variants.path ?? 'progress'} @${(sec / Y).toFixed(3)} y: basement membrane intact`, zoneOf(atSec(AK, variants, sec), 'Z1').fields.epi.bm === 1)
  }
  const s = atSec(AK, {}, 8 * Y)
  const f = zoneOf(s, 'Z1').fields
  const deepest = -(val('scThicknessUm') / 1000 + f.tumour.depthMm) // from the adjacent normal granular layer
  const st = layerStack(0.8, -1.2, s)
  check('SCC: deepest cell 2.52 mm below the surface plane', near(-deepest, 2.518, 1e-9) && near(s.props.deepestCellMm, 2.518, 1e-9))
  check('SCC: deepest cell lies in the subcutaneous fat', deepest < st.dermBot && deepest > st.satBot, `${deepest} vs dermBot ${st.dermBot.toFixed(3)} satBot ${st.satBot.toFixed(3)}`)
  check('SCC: invasion gauge 2.5 mm past the 2 mm high-risk line', s.gauges.find((g) => g.id === 'invasion').value === 2.5 && s.gauges[0].marks[0].v === 2)
  check('SCC: exophytic nodule raises the surface 1.5 mm (RV-7)', near(st.zTop - surfaceHeight(0.8, -1.2), 1.5 + (f.epi.viableUm - val('viableEpidermisUm')) / 1000, 0, 1e-6))
  const z0 = zoneOf(s, 'Z0').fields
  check('AK background: elastosis under a 60 um grenz zone', z0.dermis.elastosis === 0.7 && z0.dermis.grenzUm === 60)
  check('AK background: 3 lentigines', z0.surface.pigment.spots.length === 3 && z0.surface.pigment.spots.every((p) => p.kind === 'lentigo'))
  check('AK year 2: atypia in the lower third only', zoneOf(atSec(AK, {}, 2 * Y), 'Z1').fields.epi.atypia <= 1 / 3)
  check('AK cryo: frozen disc = lesion + 1 mm', zoneOf(atSec(AK, CRYO, 2 * Y), 'Z2').mask.r === 3.5)
  check('AK cryo: ice particles during the 7 s freeze', atSec(AK, CRYO, 2 * Y).particles.some((p) => p.kind === 'ice' && p.to - p.from === 7))
}

const MEL = DEF['cond-melanoma']
{
  const want = { 0: 'Tis', 12: 'T1a', 24: 'T2a', 36: 'T4b' }
  for (const [mo, T] of Object.entries(want)) {
    const s = atSec(MEL, {}, Number(mo) * MO)
    const f = zoneOf(s, 'Z1').fields
    const b = s.props.breslow
    const g = s.gauges.find((x) => x.id === 'ajcc-t')
    check(`melanoma month ${mo}: AJCC ${T}`, g.text === T && b.tCategory === T, `${g.text}`)
    check(`melanoma month ${mo}: Breslow gauge and probe equal tumour.depthMm`, b.depthMm === f.tumour.depthMm && near(b.topZ - b.bottomZ, f.tumour.depthMm, 0, 1e-12) && s.gauges.find((x) => x.id === 'breslow').value === f.tumour.depthMm)
    const st = layerStack(0, 0, s)
    check(`melanoma month ${mo}: probe starts at the granular-layer top over the lesion (not the surface)`, near(b.topZ, st.scBot, 0, 1e-12) && near(st.zTop - b.topZ, 0.018, 1e-6))
    const rule = 0.018 + f.tumour.depthMm - f.tumour.exoUm / 1000
    check(`melanoma month ${mo}: deepest cell = 0.018 + depth - exo/1000 below the plane`, near(surfaceHeight(0, 0) - b.bottomZ, rule, 0, 1e-6), `${(surfaceHeight(0, 0) - b.bottomZ).toFixed(4)} vs ${rule.toFixed(4)}`)
  }
  const zAt = (mo) => {
    const s = atSec(MEL, {}, mo * MO)
    return { st: layerStack(0, 0, s), z: s.props.breslow.bottomZ }
  }
  const m12 = zAt(12)
  const m24 = zAt(24)
  const m36 = zAt(36)
  check('melanoma month 12: deepest cell in the upper reticular dermis (0.62 mm)', m12.z < m12.st.papBot && m12.z > m12.st.dermBot)
  check('melanoma month 24: 1.318 mm, just touches the fat', m24.z < m24.st.dermBot && m24.z > m24.st.dermBot - 0.06)
  check('melanoma month 36: deep in the fat', m36.z < m36.st.dermBot && m36.z > m36.st.satBot)
  // AJCC 8th records Breslow to the nearest 0.1 mm: 0.75-0.84 is 0.8 (T1b), 1.01-1.04 is 1.0 (T1)
  check('AJCC table edges', ajccT(0.74, false) === 'T1a' && ajccT(0.75, false) === 'T1b' && ajccT(0.8, false) === 'T1b' && ajccT(0.6, true) === 'T1b' && ajccT(1.0, false) === 'T1b' && ajccT(1.01, false) === 'T1b' && ajccT(1.1, false) === 'T2a' && ajccT(2.0, true) === 'T2b' && ajccT(4.0, false) === 'T3a' && ajccT(4.1, true) === 'T4b')
  const nv = atSec(MEL, NAEVUS, 50 * Y)
  const n1 = zoneOf(nv, 'Z1')
  check('naevus: symmetric, matures with depth, no pagetoid cells', n1.mask.irregularity <= 0.05 && n1.fields.tumour.maturation === 1 && n1.fields.tumour.pagetoid === 0)
  check('melanoma: asymmetric outline', zoneOf(atSec(MEL, {}, 0), 'Z1').mask.irregularity >= 0.2)
}

// ---------------------------------------------------------------------------------------------
// Review regressions (SPEC-ERRATA WP7-R1..R3)

{
  // R1: with scrape on, the clearing captions keep their §7.6 order and the race keeps its caption and radial face
  const treatedCaps = [[14 * W, 'With treatment, neutrophils leave first...'], [17 * W, '...then normal maturation and the granular layer return...'], [22 * W, '...then the thickening settles...'], [28 * W, '...and widened capillaries normalise last.']]
  for (const [sec, cap] of treatedCaps) check(`psoriasis scrape on, treated: week ${sec / W} caption`, atSec(P, { course: 'treated', scrape: 'on' }, sec).caption === cap)
  const race = atSec(P, { course: 'treated', scrape: 'on' }, 10 * W)
  check('psoriasis scrape on: race caption shown and the radial face not cut away', race.caption.startsWith('Same journey') && race.overrides.microtome === null)
  check('psoriasis scrape on: week 8 explains the scrape with a cut through the disc', atSec(P, { course: 'untreated', scrape: 'on' }, 8 * W).overrides.microtome?.axis === 'y')

  // R2: lichenified rete deepen but stay irregular (never the regular psoriatic club shape)
  const lich = sampleTissue(atSec(ACD, { branch: 'chronic' }, 6 * MO), 0, -0.25)
  check('lichenification: rete elongated (60 um), irregular (regularity 0.3)', near(lich.dej.halfAmpUm, 60, 0, 1e-9) && lich.dej.regularity === 0.3)
  check('acute contact dermatitis: DEJ untouched', zoneOf(atSec(ACD, {}, 72 * H), 'Z1').fields.dej.halfAmpUm === 20)

  // R3: face lines sit on tissue (kept half of the radial face, or the cut face) whatever the microtome does
  const span = (o) => {
    const p = o.geometry.getAttribute('position')
    const xs = []
    const ys = []
    for (let i = 0; i < p.count; i++) { xs.push(p.getX(i)); ys.push(p.getY(i)) }
    return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }
  }
  for (const [id, v, name, onCap] of [['cond-melanoma', { lesion: 'melanoma' }, 'cond-melanoma:breslow-lines', false], ['cond-ak-scc', { path: 'progress' }, 'cond-ak-scc:2mm-line', true]]) {
    const ctx = createHeadlessContext()
    ctx.headless = false
    const eng = createEngine({ ctx })
    registerAll(eng)
    eng.setScenario(id, v)
    eng.setTime(0.95) // single step from t = 0: pose must not read the stale ctx.display
    const cut = eng.state.overrides.microtome
    const obj = ctx.scenarioLayer.children.find((o) => o.name === name)
    const s = span(obj)
    check(`${name}: keyframe cuts along x`, cut?.axis === 'x')
    if (onCap) check(`${name}: on the cut face x = ${cut.pos}`, obj.visible && near(s.x0, cut.pos, 0, 0.011) && s.x1 === s.x0 && s.y0 === -5 && s.y1 === 5, JSON.stringify(s))
    else check(`${name}: radial face, kept half x >= ${cut.pos} only`, obj.visible && s.x0 >= cut.pos && s.x1 === 5 && s.y0 < -5 && s.y0 > -5.011, JSON.stringify(s))
    eng.setTime(0) // no cut at t = 0 for the AK; melanoma keeps its cut
    const s0 = span(obj)
    if (onCap) check(`${name}: uncut block -> across the whole radial face`, s0.x0 === -5 && s0.x1 === 5 && s0.y0 < -5)
    eng.setScenario('anatomy-tour')
  }
}

// ---------------------------------------------------------------------------------------------
// QC F1 / F2 / UX-3: a persistent caption never contradicts the live gauges. Dense sweep (every 1/400 of the clock).
{
  const T_OF_CAPTION = [
    [/^Melanoma in situ/, 'Tis'], [/T1a\b/, 'T1a'], [/T1b\b/, 'T1b'], [/T2a\b/, 'T2a'], [/T3a\b/, 'T3a'], [/T3b\b/, 'T3b'], [/T4b\b/, 'T4b'],
  ]
  const mel = DEF['cond-melanoma']
  let bad = []
  let n = 0
  for (let i = 0; i <= 400; i++) {
    const s = engine.evaluate('cond-melanoma', { lesion: 'melanoma' }, i / 400)
    const T = s.gauges.find((g) => g.id === 'ajcc-t')?.text
    for (const [re, want] of T_OF_CAPTION) {
      if (re.test(s.caption)) {
        n++
        if (T !== want) bad.push(`t=${(i / 400).toFixed(3)} caption '${s.caption}' vs gauge ${T}`)
      }
    }
    if (/^Microinvasion/.test(s.caption) && !(T === 'T1a' || (T === 'Tis' && zoneOf(s, 'Z1').fields.tumour.depthMm === 0))) bad.push(`t=${i / 400} microinvasion vs ${T}`)
  }
  check(`melanoma: every staged caption matches the live AJCC gauge (${n} frames)`, bad.length === 0 && n > 200, bad.slice(0, 3).join('; '))
  check('melanoma: in-situ phase holds Breslow 0 / Tis until microinvasion', atSec(mel, {}, 5.9 * MO).gauges.find((g) => g.id === 'ajcc-t').text === 'Tis')
  bad = []
  n = 0
  for (const v of [{ path: 'progress' }, { path: 'cryotherapy' }]) {
    for (let i = 0; i <= 800; i++) {
      const s = engine.evaluate('cond-ak-scc', v, i / 800)
      const inv = s.gauges.find((g) => g.id === 'invasion').value
      const bm = zoneOf(s, 'Z1').fields.epi.bm
      if (/above the membrane|membrane intact/.test(s.caption)) {
        n++
        if (!(bm >= 1 && inv === 0)) bad.push(`${v.path} t=${(i / 800).toFixed(4)} '${s.caption.slice(0, 30)}' bm ${bm} invasion ${inv}`)
      }
    }
  }
  check(`AK: whenever the caption says the membrane is intact, bm = 1 and invasion 0 (${n} frames)`, bad.length === 0 && n > 100, bad.slice(0, 3).join('; '))
  const ak = DEF['cond-ak-scc']
  const s0 = atSec(ak, {}, 0)
  check('AK background (QC F13): mottling applies (pigment amount > 0, kind lentigo) and the lentigines are near full strength', zoneOf(s0, 'Z0').fields.surface.pigment.amount > 0 && zoneOf(s0, 'Z0').fields.surface.pigment.kind === 'lentigo' && zoneOf(s0, 'Z0').fields.surface.pigment.spots.every((p) => p.amount >= 0.9))
  const c5 = zoneOf(atSec(ak, CRYO, 2 * Y + 5 * D), 'Z1').fields.surface
  const c7 = zoneOf(atSec(ak, CRYO, 2 * Y + 7 * D), 'Z1').fields.surface
  check('AK cryo (QC F22): the blister has dried flat under a serous crust by day 7', c7.extraElevUm === 0 && c7.crustUm > 50 && c7.crustKind === 'serous' && c5.extraElevUm < 200)
  check('AK cryo: crust shed by day 21', zoneOf(atSec(ak, CRYO, 2 * Y + 21 * D), 'Z1').fields.surface.crustUm === 0)
}

// ---------------------------------------------------------------------------------------------

console.log(`tools/check-wp7.mjs: ${passed} passed, ${failures.length} failed`)
for (const [k, ms] of Object.entries(timing)) console.log(`  eval ${ms.toFixed(3)} ms  ${k}`)
if (failures.length) {
  for (const f of failures) console.log(`  FAIL ${f}`)
  process.exit(1)
}
