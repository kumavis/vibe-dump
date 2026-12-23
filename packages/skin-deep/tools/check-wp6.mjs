// tools/check-wp6.mjs — WP6 acceptance checks (SPEC §6 WP6), pure Node: `node tools/check-wp6.mjs`.
//
//  1. every §4.1 keyframe value (transcribed below) is reproduced at its time (engine.evaluate(id, variants, t));
//     captions equal the table captions; the SPEC-ERRATA WP6 readings are asserted where they replace a value
//  2. purity: 200 seeded random times evaluated shuffled == sorted; same t twice identical; 0 -> 1 -> 0 and variant
//     switch-and-back through a stateful engine identical to a fresh evaluation; all variant combinations evaluate
//  3. every field update() writes is a FIELDS leaf inside its range (checked BEFORE finalizeState can clamp);
//     update() touches only zones/particles/gauges/props; particles, gauges, highlights, views valid
//  4. physical ratios: TEWL particle rates, SPF transmission 1/SPF, UV dose maths, photoproduct kinetics, MMP 0.15x
//  5. captions <= 18 words, caveats <= 30, sources in Appendix A; §3.4 labels registered by enter(); exit() leaves no
//     label, pin, anchor or prop behind
//  6. no Math.random / Date.now in the WP6 files; update + finalize within the 2 ms budget (§5.13)
// Exit code 1 on any failure.

import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { createEngine, clockOf, keyframesOf, resolveVariants, makeEnv } from '../src/core/engine.js'
import { createHeadlessContext } from '../src/core/headless.js'
import { registerAll, getScenario } from '../src/scenarios/index.js'
import { baselineState, finalizeState, hashState, DEFAULT_SETTINGS, cloneJson } from '../src/core/state.js'
import { FIELDS_BY_PATH, PARTICLE_NAMES, ZONE_MASK_NAMES, MAX_ZONES } from '../src/core/contract.js'
import { parseRef, parseFace } from '../src/core/anchors.js'
import { mulberry32 } from '../src/core/rng.js'
import { val } from '../src/data/anatomy.js'
import { SOURCES } from '../src/data/sources.js'
import { MIN, HOUR, DAY, WEEK, MONTH, YEAR } from '../src/core/timeline-math.js'
import { cpdRemaining } from '../src/scenarios/care-shared.js'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const SPEC = readFileSync(join(ROOT, 'research/SPEC.md'), 'utf8')
const IDS = ['care-wash', 'care-winter-moisturize', 'care-sun-unprotected', 'care-sunscreen', 'care-retinoid', 'care-twenty-summers']
const FILES = ['care-wash', 'care-winter-moisturize', 'care-sun-unprotected', 'care-sunscreen', 'care-retinoid', 'care-twenty-summers', 'care-shared']

let failures = 0
let passes = 0
const fail = (msg) => {
  failures++
  console.log(`  FAIL ${msg}`)
}
const ok = (cond, msg) => (cond ? passes++ : fail(msg))
const section = (t) => console.log(`\n== ${t}`)

// ---------------------------------------------------------------------------------------------
// SPEC parsing: §3 label ids, §3.4 registrations, Appendix A source ids

function tableRows(from, to) {
  const a = SPEC.indexOf(from)
  const b = SPEC.indexOf(to, a + from.length)
  return SPEC.slice(a, b).split('\n').filter((l) => l.startsWith('| ') && !l.startsWith('| id') && !l.startsWith('|---')).map((l) => l.split('|').slice(1, -1).map((c) => c.trim()))
}
const LABEL_IDS = new Set([...tableRows('### 3.1 Macro band', '### 3.4'), ...tableRows('### 3.4 Scenario-registered labels', '## 4. Scenario catalogue')].map((r) => r[0]))
const SCENARIO_LABELS_34 = {}
for (const r of tableRows('### 3.4 Scenario-registered labels', '## 4. Scenario catalogue')) {
  for (const who of r[3].split(',').map((s) => s.trim())) (SCENARIO_LABELS_34[who] ??= []).push(r[0])
}
const APPENDIX_IDS = new Set(tableRows('## Appendix A', '## Medical review log').map((r) => r[0]).filter((id) => /^[a-z0-9]+$/.test(id)))

// ---------------------------------------------------------------------------------------------
// Engine

const engine = createEngine({})
registerAll(engine)
const ENV = makeEnv()
const defOf = (id) => engine.get(id)

function evalAt(id, variants, sec) {
  const def = defOf(id)
  const c = clockOf(def, resolveVariants(def, variants))
  // toSec(toT(sec)) can land 1 ulp below sec, which would still show the previous keyframe (rule 3 uses
  // kf.sec <= sec): nudge t up until the evaluated second reaches the requested one
  let t = c.toT(sec)
  for (let i = 0; i < 40 && c.toSec(t) < sec && t < 1; i++) t = Math.min(1, t + Number.EPSILON * 2 ** i)
  const s = engine.evaluate(id, variants, t)
  return { s, t, err: Math.abs(s.clock.sec - sec) / Math.max(1, sec) }
}
const zoneOf = (s, z) => s.zones.find((q) => q.id === z)
function read(s, zone, path) {
  if (path.startsWith('gauge:')) return s.gauges.find((g) => g.id === path.slice(6))?.value
  if (path.startsWith('props.')) return path.slice(6).split('.').reduce((o, k) => o?.[k], s.props)
  if (path === 'filmUm') {
    const f = zoneOf(s, zone).fields.surface.film
    return f.dryUm + (f.wetUm - f.dryUm) * f.wet // §5.3.3: mix(dryUm, wetUm, wet)
  }
  return path.split('.').reduce((o, k) => o?.[k], zoneOf(s, zone)?.fields)
}

// ---------------------------------------------------------------------------------------------
// 1. The §4.1 tables, transcribed. { id, v, sec, at, caption?, Zn: { path: value } , tol? }
// Times: §4.1.1 "day 5 (after 4 washes/day)" = 1 h after the last wash (day 5, 12:00 + 1 h after clock 08:00);
// §4.1.2 "day 14 + 0" = the 20 s spread; §4.1.3 "+X h" = X h after the 60 min exposure, "+X d" = X days from the
// start; §4.1.4 "+24 h" = 24 h after the last exposure; §4.1.5 month 12 = day 365.

const D5 = 5 * DAY + 13 * HOUR
const PHYS = 0.025 // photoproduct kinetics are §2.8 half-lives; the tables round them (0.933 -> 0.94, 0.167 -> 0.17)

const EXP = [
  // ---- §4.1.1 care-wash
  { id: 'care-wash', sec: 0, caption: 'Two halves of the same forearm, about to be washed.', Z1: { 'sc.pH': 4.9, 'sc.tewl': 6, 'surface.film.kind': 'none' }, Z2: { 'sc.pH': 4.9, 'sc.tewl': 6 } },
  { id: 'care-wash', sec: 30, caption: 'Detergent micelles lift oil and barrier lipid; soap swells the dead cells far more.', Z1: { 'surface.film.kind': 'soap-lather', 'surface.film.wetUm': 30, 'sc.swelling': 1.8 }, Z2: { 'surface.film.kind': 'syndet-lather', 'surface.film.wetUm': 30, 'sc.swelling': 1.2 } },
  { id: 'care-wash', sec: 10 * MIN, caption: 'Soap left the surface alkaline (pH 6.5) and lets water escape faster.', Z1: { 'sc.swelling': 0.9, 'sc.edgeCurl': 0.4, 'sc.lipidIntegrity': 0.75, 'sc.nmf': 0.7, 'sc.pH': 6.5, 'sc.tewl': 10, 'gauge:ph-Z1': 6.5, 'gauge:tewl-Z1': 10 }, Z2: { 'sc.lipidIntegrity': 0.95, 'sc.pH': 5.2, 'sc.tewl': 6.6, 'gauge:ph-Z2': 5.2 } },
  { id: 'care-wash', sec: 30 * MIN, caption: 'An alkaline surface switches on enzymes that loosen cells too early.', Z1: { 'sc.desmoRetention': -0.3, 'sc.pH': 6.0 } },
  { id: 'care-wash', sec: 3 * HOUR, caption: 'Repair: granular cells release lipid packets to rebuild the mortar.', Z1: { 'sc.pH': 5.0, 'sc.tewl': 8 }, Z2: { 'sc.pH': 4.9, 'sc.tewl': 6 } },
  { id: 'care-wash', sec: D5, caption: 'Five days of hot soap: water loss tripled and early irritant dermatitis.', Z1: { 'sc.tewl': 18, 'surface.erythema': 0.25, 'surface.scale': 0.3, 'sc.lipidIntegrity': 0.5, 'epi.spongiosis': 0.15, 'epi.lymphoExo': 100 }, Z2: { 'sc.tewl': 7, 'sc.lipidIntegrity': 0.95 } },
  { id: 'care-wash', sec: 12 * DAY, caption: 'A week after stopping, the barrier is about 90 % repaired.', Z1: { 'sc.tewl': 6.5, 'surface.erythema': 0, 'surface.scale': 0.05 } },
]

const T14 = 14 * DAY
for (const p of ['humectant', 'occlusive', 'ceramide']) {
  const v = { product: p }
  const id = 'care-winter-moisturize'
  EXP.push(
    { id, v, sec: 0, caption: 'Indoor winter air at 25 % humidity starts drying the outer layers.', Z0: { 'sc.waterOuter': 0.2, 'gauge:hydration': 50 } },
    { id, v, sec: 7 * DAY, caption: 'Dry cells cannot shed singly: their rivets fail to dissolve.', Z0: { 'sc.waterOuter': 0.12, 'sc.desmoRetention': 0.6, 'sc.edgeCurl': 0.5, 'sc.nmf': 0.6, 'surface.scale': 0.35, 'sc.flakes': 0.2, 'gauge:hydration': 38 } },
    { id, v, sec: T14, caption: 'Flakes mean shedding failed, not that skin sheds too fast.', Z0: { 'sc.waterOuter': 0.08, 'sc.desmoRetention': 0.9, 'sc.edgeCurl': 0.8, 'surface.scale': 0.6, 'sc.flakes': 0.35, 'surface.fissures': 0.15, 'sc.tewl': 8, 'gauge:hydration': 30, 'surface.film.kind': 'none' } },
    { id, v, sec: T14 + 20, caption: 'A cream film about as thick as half the stratum corneum.', Z0: { 'surface.film.kind': p, 'surface.film.wetUm': 10, 'surface.film.wet': 1, 'surface.gloss': 0.6, filmUm: 10 } },
    { id, v, sec: T14 + 10 * MIN, caption: 'Most of a lotion is water that evaporates within minutes.', Z0: p === 'occlusive' ? { 'surface.film.dryUm': 10, filmUm: 10 } : { 'surface.film.dryUm': 3, 'surface.film.wet': 0, filmUm: 3 } },
    { id, v, sec: T14 + HOUR, caption: { humectant: 'Glycerin pulls water into the outer cells.', occlusive: 'Petrolatum cuts water loss by 98 %.', ceramide: 'Matched lipids rebuild the mortar.' }[p],
      Z0: {
        humectant: { 'sc.swelling': 1.25, 'sc.edgeCurl': 0.2, 'surface.scale': 0.1, 'gauge:hydration': 45, 'sc.tewl': 7.5 },
        occlusive: { 'sc.tewl': 0.16, 'sc.edgeCurl': 0.3, 'gauge:hydration': 42, filmUm: 10 },
        ceramide: { 'sc.lipidIntegrity': 0.8, 'sc.tewl': 6.5 },
      }[p] },
    { id, v, sec: T14 + DAY, caption: 'Without reapplication, much of the effect fades within a day.',
      Z0: { humectant: { 'gauge:hydration': 36 }, occlusive: { filmUm: 2, 'surface.film.dryUm': 2, 'sc.tewl': 7 }, ceramide: { 'sc.lipidIntegrity': 0.85 } }[p] },
    { id, v, sec: 28 * DAY, caption: 'Two weeks of daily moisturiser: cells shed one by one again.', Z0: { 'sc.waterOuter': 0.18, 'sc.desmoRetention': 0.1, 'sc.edgeCurl': 0.05, 'surface.scale': 0.05, 'sc.flakes': 0, 'surface.fissures': 0, 'sc.tewl': 6, 'gauge:hydration': 48 } },
  )
}

{
  const id = 'care-sun-unprotected'
  const E = 60 * MIN
  EXP.push(
    { id, sec: 0, caption: 'UVB stops mostly in the epidermis; UVA reaches the dermis.', Z0: { 'epi.cpd': 0, 'epi.ipd': 0 } },
    { id, sec: 15 * MIN, caption: 'Existing melanin darkens within minutes; no new pigment yet.', Z0: { 'epi.ipd': 0.5, 'epi.cpd': 0.25 } },
    { id, sec: E, caption: '6.3 standard erythema doses: about twice what burns this skin.', Z0: { 'epi.cpd': 1.0, 'epi.pp64': 0.33, 'epi.ipd': 0.5, 'gauge:uv-sed': 6.3, 'gauge:uv-med': 2.1 }, tol: { 'epi.pp64': PHYS } },
    { id, sec: E + HOUR, Z0: { 'epi.ipd': 0 } },
    // SPEC-ERRATA FF-3: the SPEC +3 h caption (melanocyte dark CPD) is replaced by what the section shows
    { id, sec: E + 3 * HOUR, caption: 'Hours later almost all the DNA damage is still unrepaired, most in the upper layers.', Z0: { 'epi.pp64': 0.17, 'epi.cpd': 0.94, 'props.melanocyteCpd': 0.94 + 0.2 }, tol: { 'epi.pp64': PHYS, 'epi.cpd': PHYS, 'props.melanocyteCpd': PHYS } },
    { id, sec: E + 4 * HOUR, caption: 'Redness starts as capillary loops widen.', Z0: { 'surface.erythema': 0.15, 'vessels.lumen': 1.3, 'vessels.plexusDilation': 1.2 } },
    { id, sec: E + 18 * HOUR, caption: 'Peak redness at about 18 hours.', Z0: { 'surface.erythema': 0.7, 'vessels.lumen': 1.6, 'vessels.plexusDilation': 1.5, 'vessels.leak': 0.2, 'dermis.edema': 0.15 } },
    { id, sec: E + 24 * HOUR, caption: 'Sunburn cells: keratinocytes that killed themselves rather than keep damaged DNA.', Z0: { 'epi.sunburnPerMm': 20, 'epi.langerhans': 0.4, 'epi.cpd': 0.57 }, tol: { 'epi.cpd': PHYS } },
    { id, sec: 3 * DAY, caption: 'Melanocytes enlarge and grow more branches.', Z0: { 'surface.erythema': 0.2, 'epi.sunburnPerMm': 2, 'epi.dendricity': 1.3, 'epi.melanin': 1.05 } },
    { id, sec: 8 * DAY, caption: 'A tan gives protection worth only about SPF 3.', Z0: { 'surface.erythema': 0, 'epi.melanin': 1.35, 'epi.transfer': 1.5, 'epi.viableUm': 66, 'sc.thicknessUm': 21, 'sc.flakes': 0.15, 'epi.langerhans': 0.8, 'epi.cpd': 0.02 } },
    { id, sec: 42 * DAY, caption: 'Six weeks later the tanned cells have been shed.', Z0: { 'epi.melanin': 1.05, 'epi.viableUm': 57, 'sc.thicknessUm': 18, 'epi.langerhans': 1 } },
  )
}

{
  const id = 'care-sunscreen'
  const R = { swim: 'reapply' }
  const N = { swim: 'no-reapply' }
  const film0 = { Z1: { 'surface.film.kind': 'sunscreen', 'surface.film.wetUm': 20, 'surface.film.pooling': 0.5, 'surface.film.spf': 30, 'surface.film.wet': 1 }, Z2: { 'surface.film.kind': 'sunscreen', 'surface.film.wetUm': 7.5, 'surface.film.pooling': 0.8, 'surface.film.spf': 10 } }
  const film15 = { Z1: { 'surface.film.dryUm': 8, 'surface.film.wet': 0 }, Z2: { 'surface.film.dryUm': 3 } }
  // SPEC-ERRATA WP6-6: the no-reapply +24 h cpd values 0.23 / 0.68 of the table are the CPD *induced* (dose / 2.1 MED);
  // the CPD present a day later has repaired with the same §2.8 kinetics as §4.1.3. Both are asserted.
  const nr24 = 195 * MIN + 24 * HOUR
  const induced = { Z1: ((105 / 60) * 2.1) / 30 / 2.1 + ((60 / 60) * 2.1) / 6 / 2.1, Z2: ((105 / 60) * 2.1) / 10 / 2.1 + ((60 / 60) * 2.1) / 2 / 2.1 }
  const present = (spf1, spf2) => ((105 / 60) / spf1) * cpdRemaining(nr24 - 120 * MIN) + (1 / spf2) * cpdRemaining(nr24 - 195 * MIN)
  EXP.push(
    { id, v: R, sec: 0, caption: 'Same SPF 30 bottle: label amount on the left, typical amount on the right.', ...film0 },
    { id, v: R, sec: 15 * MIN, caption: 'Real-world use is a third to a half of the tested amount.', ...film15 },
    { id, v: R, sec: 75 * MIN, caption: 'SPF 30 lets through 1 in 30 burning photons; thin film lets through more.', Z1: { 'epi.cpd': 0.033 }, Z2: { 'epi.cpd': 0.1 }, tol: { 'epi.cpd': 0.011 } },
    { id, v: R, sec: 75 * MIN + 24 * HOUR, caption: 'Neither half burned at this dose, but the thin half took three times the damage.', Z1: { 'surface.erythema': 0, 'epi.sunburnPerMm': 0 }, Z2: { 'surface.erythema': 0.05, 'epi.sunburnPerMm': 1 } },
    { id, v: N, sec: 0, ...film0 },
    { id, v: N, sec: 15 * MIN, ...film15 },
    { id, v: N, sec: 135 * MIN, caption: 'A swim strips most of the film.', Z1: { 'surface.film.spf': 6, 'surface.film.dryUm': 8 * 0.2 }, Z2: { 'surface.film.spf': 2, 'surface.film.dryUm': 3 * 0.2 } },
    { id, v: N, sec: nr24, caption: 'Without reapplying, protection collapses.',
      Z1: { 'surface.erythema': 0, 'epi.sunburnPerMm': 0, 'epi.cpd': present(30, 6), 'gauge:med-Z1': 0.47 },
      // LEAD RESOLUTION LR-15 (WP6-R7): pink skin has dilated vessels, coupled at the §4.1.3 peak (0.7 <-> 1.6 / 1.5)
      Z2: { 'surface.erythema': 0.45, 'epi.sunburnPerMm': 10, 'epi.cpd': present(10, 2), 'gauge:med-Z2': 1.42, 'vessels.lumen': 1 + 0.6 * (0.45 / 0.7), 'vessels.plexusDilation': 1 + 0.5 * (0.45 / 0.7) }, tol: { 'gauge:med-Z1': 0.011, 'gauge:med-Z2': 0.011, 'vessels.lumen': 0.001, 'vessels.plexusDilation': 0.001 } },
  )
  ok(Math.abs(induced.Z1 - 0.23) / 0.23 < 0.025 && Math.abs(induced.Z2 - 0.68) / 0.68 < 0.025, `§4.1.4 no-reapply induced CPD ${induced.Z1.toFixed(3)} / ${induced.Z2.toFixed(3)} vs table 0.23 / 0.68`)
}

for (const start of ['photoaged', 'young']) {
  const id = 'care-retinoid'
  const v = { start }
  const aged = start === 'photoaged'
  EXP.push(
    { id, v, sec: 0, caption: 'Retinoic acid enters keratinocyte nuclei and switches on new genes.', Z0: aged ? { 'dermis.elastosis': 0.4, 'dermis.collagen': 0.8, 'dermis.fibroCollapse': 0.3, 'dej.flatten': 0.2, 'surface.pigment.kind': 'lentigo', 'surface.pigment.mottling': 0.3 } : { 'dermis.elastosis': 0, 'dermis.collagen': 1, 'surface.pigment.mottling': 0 } },
    { id, v, sec: 4 * DAY, caption: 'Within days, basal cells divide faster.', Z0: { 'epi.mitosis': 1.5 } },
    { id, v, sec: 2 * WEEK, caption: 'It often gets worse before better: irritation peaks around two weeks.', Z0: { 'surface.erythema': 0.3, 'surface.scale': 0.4, 'sc.tewl': 11, 'vessels.lumen': 1.2 } },
    { id, v, sec: 6 * WEEK, caption: 'The skin accommodates.', Z0: { 'surface.erythema': 0.05, 'surface.scale': 0.05, 'sc.tewl': 6.5 } },
    { id, v, sec: 6 * MONTH, caption: 'Living epidermis thicker by about 30 %; the dead layer thinner and tidier.', Z0: { 'epi.viableUm': 74, 'epi.granularLayers': 4, 'sc.thicknessUm': 14, 'sc.compaction': 0.8, 'epi.mitosis': 2, 'epi.melanin': 0.75, ...(aged ? { 'surface.pigment.mottling': 0.15 } : {}) } },
    { id, v, sec: 365 * DAY, caption: 'New collagen formation rose about 80 % in photodamaged skin.', Z0: aged ? { 'dermis.fibroActivity': 1.8, 'dermis.fibroCollapse': 0.1, 'dermis.collagen': 0.95, 'dermis.elastosis': 0.35 } : { 'dermis.fibroActivity': 1.8 } },
  )
}

{
  const id = 'care-twenty-summers'
  EXP.push(
    { id, sec: 0, caption: 'Same arm, two habits, twenty years.', Z1: { 'dermis.elastosis': 0, 'dermis.collagen': 1 }, Z2: { 'dermis.elastosis': 0, 'dermis.collagen': 1 } },
    { id, sec: 190 * DAY, caption: 'Even sun that never burns switches on collagen-cutting enzymes for days.', Z1: { 'dermis.mmp': 1 }, Z2: { 'dermis.mmp': 0.15 } },
    { id, sec: 171.5 * DAY, Z1: { 'dermis.fibroActivity': 0.2 }, Z2: { 'dermis.fibroActivity': 1 } },
    { id, sec: 10 * YEAR, caption: 'Damaged elastic material builds up beneath a spared band.', Z1: { 'dermis.elastosis': 0.35, 'dermis.grenzUm': 80, 'dermis.collagen': 0.85 }, Z2: { 'dermis.elastosis': 0.05, 'dermis.collagen': 0.97 } },
    { id, sec: 20 * YEAR, caption: 'Unprotected: sagging collagen, mottled pigment, a precancer. Protected: close to its age.',
      Z1: { 'dermis.elastosis': 0.8, 'dermis.grenzUm': 60, 'dermis.collagen': 0.7, 'dermis.fibroCollapse': 0.5, 'dej.flatten': 0.35, 'epi.viableUm': 50, 'vessels.telangiectasia': 0.4 },
      Z2: { 'dermis.elastosis': 0.12, 'dermis.collagen': 0.92, 'dej.flatten': 0.1, 'epi.viableUm': 55 },
      Z3: { 'epi.atypia': 0.33, 'surface.scaleKind': 'adherent', 'tumour.kind': 'ak' } },
  )
}

section('1. §4.1 keyframe values')
let maxDev = 0
let nValues = 0
for (const x of EXP) {
  const { s, err } = evalAt(x.id, x.v ?? {}, x.sec)
  const tag = `${x.id}${x.v ? ' ' + JSON.stringify(x.v) : ''} @ ${s.clock.label}`
  ok(err < 1e-6, `${tag}: clock roundtrip error ${err}`)
  if (x.caption !== undefined) ok(s.caption === x.caption, `${tag}: caption '${s.caption}' != '${x.caption}'`)
  for (const z of ['Z0', 'Z1', 'Z2', 'Z3']) {
    for (const [path, want] of Object.entries(x[z] ?? {})) {
      nValues++
      const got = read(s, z, path)
      if (typeof want === 'string') {
        ok(got === want, `${tag} ${z}.${path} = '${got}', want '${want}'`)
        continue
      }
      const tol = x.tol?.[path] ?? 0.01
      const dev = Math.abs(got - want) / Math.max(Math.abs(want), 0.05)
      maxDev = Math.max(maxDev, Number.isFinite(dev) ? dev : 1)
      if (process.env.WP6_VERBOSE && dev > 1e-3) console.log(`  note ${tag} ${z}.${path} = ${got} vs ${want} (${(dev * 100).toFixed(2)} %)`)
      ok(Number.isFinite(got) && dev <= tol, `${tag} ${z}.${path} = ${got}, want ${want} (dev ${(dev * 100).toFixed(2)} % > ${(tol * 100).toFixed(1)} %)`)
    }
  }
}
console.log(`  ${EXP.length} keyframe rows, ${nValues} values; worst deviation ${(maxDev * 100).toFixed(2)} % (acceptance 5 %)`)
ok(maxDev <= 0.05, `worst keyframe deviation ${(maxDev * 100).toFixed(2)} % exceeds 5 %`)

// Twenty summers: spots per keyframe and their sizes (lentigines 1-3 mm across)
{
  const spots = (s) => zoneOf(s, 'Z1').fields.surface.pigment.spots.filter((p) => p.amount > 0)
  const y10 = spots(evalAt('care-twenty-summers', {}, 10 * YEAR).s)
  const y20 = spots(evalAt('care-twenty-summers', {}, 20 * YEAR).s)
  ok(y10.filter((p) => p.kind === 'lentigo').length === 2 && y10.filter((p) => p.kind === 'guttate').length === 0, 'twenty-summers: 2 lentigines and no guttate spots at year 10')
  ok(y20.filter((p) => p.kind === 'lentigo').length === 3 && y20.filter((p) => p.kind === 'guttate').length === 2, 'twenty-summers: 3 lentigines + 2 guttate spots at year 20')
  ok(y20.every((p) => p.kind !== 'lentigo' || (2 * p.r >= 1 && 2 * p.r <= 3)), 'twenty-summers: lentigines 1-3 mm across')
  ok(y20.every((p) => p.c[0] + p.r <= -0.3), 'twenty-summers: every spot lies inside Z1 (x < 0), clear of the feather')
  const z3 = zoneOf(evalAt('care-twenty-summers', {}, 20 * YEAR).s, 'Z3')
  ok(z3?.mask.kind === 'disc' && z3.mask.c[0] === -2.5 && z3.mask.c[1] === 2 && 2 * z3.mask.r === 4, 'twenty-summers: AK patch is a 4 mm disc at (-2.5, 2)')
  ok(!zoneOf(evalAt('care-twenty-summers', {}, 9 * YEAR).s, 'Z3'), 'twenty-summers: no AK zone before year 10')
}

// ---------------------------------------------------------------------------------------------
section('2. purity, determinism, scrubbing, variants')

function combos(def) {
  let out = [{}]
  for (const v of def.variants ?? []) out = out.flatMap((c) => v.options.map((o) => ({ ...c, [v.key]: o.value })))
  return out.filter((c) => (def.variants ?? []).every((v) => !v.when || v.when(resolveVariants(def, c)) || c[v.key] === v.default))
}

for (const id of IDS) {
  const def = defOf(id)
  for (const v of combos(def)) {
    const tag = `${id} ${JSON.stringify(v)}`
    const rng = mulberry32(0x5eed + id.length * 97 + JSON.stringify(v).length)
    const ts = Array.from({ length: 200 }, () => rng())
    ts.push(0, 1, 0.25, 0.4, 0.5, 0.55, 0.7)
    const sorted = [...ts].sort((a, b) => a - b)
    const shuffled = [...ts]
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1))
      ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
    }
    const H1 = new Map(sorted.map((t) => [t, hashState(engine.evaluate(id, v, t))]))
    let bad = 0
    for (const t of shuffled) if (hashState(engine.evaluate(id, v, t)) !== H1.get(t)) bad++
    ok(bad === 0, `${tag}: ${bad} of ${ts.length} shuffled evaluations differ from sorted`)

    // stateful engine with the headless ctx: scrub 0 -> 1 -> 0 and back, plus variant switch and back
    const ctx = createHeadlessContext()
    const eng = createEngine({ env: ctx.env, bus: ctx.bus, ctx })
    registerAll(eng)
    eng.setScenario(id, v)
    const h0 = hashState(eng.state)
    for (const t of [0.3, 0.7, 1, 0.5, 0]) eng.setTime(t)
    ok(hashState(eng.state) === h0 && h0 === hashState(engine.evaluate(id, v, 0)), `${tag}: scrub 0 -> 1 -> 0 not identical`)
    eng.setTime(0.62)
    const hMid = hashState(eng.state)
    ok(hMid === hashState(engine.evaluate(id, v, 0.62)), `${tag}: stateful engine at t=0.62 differs from evaluate`)
    for (const vv of def.variants ?? []) {
      const other = vv.options.find((o) => o.value !== resolveVariants(def, v)[vv.key])
      if (!other) continue
      eng.setVariant(vv.key, other.value)
      eng.setVariant(vv.key, resolveVariants(def, v)[vv.key])
      ok(hashState(eng.state) === hMid, `${tag}: variant ${vv.key} switch-and-back not identical`)
    }
    eng.dispose()
    ok(eng.leaks.length === 0, `${tag}: engine reported leaks ${eng.leaks.join('; ')}`)
  }
}

// ---------------------------------------------------------------------------------------------
section('3. fields written by update() exist in FIELDS and stay in range; state shape')

const VALID_REGION = new Set(['box', 'surface', 'follicle', 'wound', 'vessel'])
function walkFields(obj, prefix, visit) {
  for (const [k, v] of Object.entries(obj)) {
    const p = prefix ? `${prefix}.${k}` : k
    if (FIELDS_BY_PATH[p]) visit(p, v, FIELDS_BY_PATH[p])
    else if (v && typeof v === 'object' && !Array.isArray(v)) walkFields(v, p, visit)
    else visit(p, v, null)
  }
}
function checkTarget(ref, tag) {
  if (Array.isArray(ref)) return ok(ref.length === 3 && ref.every(Number.isFinite), `${tag}: bad target array`)
  try {
    const p = parseRef(ref)
    if (p.scheme === 'face') parseFace(p.rest)
    else if (p.scheme === 'surf') ok(/^-?[\d.]+,-?[\d.]+$/.test(p.rest), `${tag}: bad surf ref ${ref}`)
    else ok(['brick', 'loop'].includes(p.scheme) || !p.scheme, `${tag}: unknown scheme in ${ref}`)
    passes++
  } catch (e) {
    fail(`${tag}: ${e.message}`)
  }
}
const viewOk = (vw, tag) => {
  if (vw === null) return
  checkTarget(vw.target, tag)
  ok(Math.abs(Math.hypot(...vw.dir) - 1) < 1e-3 && vw.H > 0.01 && vw.H <= 60, `${tag}: dir must be a unit vector and 0.01 < H <= 60`)
}

const UPDATE_KEYS = new Set(['zones', 'particles', 'gauges', 'props', 'wound', 'overlays'])
const usedFields = new Set()
for (const id of IDS) {
  const def = defOf(id)
  for (const v of combos(def)) {
    const vars = resolveVariants(def, v)
    const clock = clockOf(def, vars)
    const tag = `${id} ${JSON.stringify(v)}`
    const kfs = keyframesOf(def, vars)
    const times = [...Array.from({ length: 81 }, (_, i) => clock.toSec(i / 80)), ...kfs.map((k) => k.sec)]
    let fieldErr = 0
    let shapeErr = 0
    for (const sec of times) {
      const raw = baselineState(DEFAULT_SETTINGS)
      raw.clock = { t: clock.toT(sec), sec, label: clock.format(sec) }
      const before = cloneJson(raw)
      def.update(raw, sec, ENV, vars)
      for (const k of Object.keys(raw)) {
        if (!UPDATE_KEYS.has(k) && JSON.stringify(raw[k]) !== JSON.stringify(before[k])) {
          shapeErr++
          if (shapeErr < 4) fail(`${tag} @ ${sec}: update() wrote state.${k}`)
        }
      }
      ok(raw.zones.length <= MAX_ZONES && raw.zones[0].id === 'Z0' && new Set(raw.zones.map((z) => z.id)).size === raw.zones.length, `${tag}: zone list invalid`)
      for (const z of raw.zones) {
        if (!ZONE_MASK_NAMES.includes(z.mask.kind)) fail(`${tag}: zone ${z.id} mask '${z.mask.kind}'`)
        walkFields(z.fields, '', (path, value, row) => {
          usedFields.add(path)
          let bad = null
          if (!row) bad = 'not a FIELDS leaf'
          else if (row.kind === 'num') {
            if (!(value === null && row.nullable) && !(typeof value === 'number' && Number.isFinite(value) && value >= row.min && value <= row.max)) bad = `${value} outside [${row.min}, ${row.max}]`
          } else if (row.kind === 'enum' && !row.values.includes(value)) bad = `'${value}' not in ${row.values.join('|')}`
          else if (row.kind === 'array' && (!Array.isArray(value) || (row.maxItems && value.length > row.maxItems))) bad = 'bad array'
          else if (row.kind === 'bool' && typeof value !== 'boolean') bad = 'not a boolean'
          if (bad) {
            fieldErr++
            if (fieldErr < 6) fail(`${tag} @ ${sec}: ${z.id}.${path} ${bad}`)
          }
        })
      }
      for (const e of raw.particles) {
        const good = PARTICLE_NAMES.includes(e.kind) && VALID_REGION.has(e.region?.kind) && Number.isFinite(e.rate) && e.rate >= 0 && Number.isInteger(e.seed) && e.from <= e.to && (!e.zone || raw.zones.some((z) => z.id === e.zone))
        if (!good) fail(`${tag} @ ${sec}: bad emitter ${JSON.stringify(e)}`)
      }
      const gids = new Set()
      for (const g of raw.gauges) {
        const good = typeof g.id === 'string' && !gids.has(g.id) && typeof g.label === 'string' && typeof g.unit === 'string' && Number.isFinite(g.value) && g.value >= g.min && g.value <= g.max
        gids.add(g.id)
        if (!good) fail(`${tag} @ ${sec}: bad gauge ${JSON.stringify(g)}`)
      }
      ok(JSON.stringify(raw.props) === JSON.stringify(JSON.parse(JSON.stringify(raw.props))), `${tag}: props not JSON`)
    }
    ok(fieldErr === 0, `${tag}: ${fieldErr} field range/leaf errors`)
    // keyframe metadata
    for (const k of kfs) {
      ok(k.sec >= clock.startSec && k.sec <= clock.endSec, `${tag}: keyframe '${k.label}' at ${k.sec} outside the clock`)
      ok((k.highlights ?? []).every((h) => LABEL_IDS.has(h)), `${tag}: keyframe '${k.label}' highlights unknown label ids ${k.highlights}`)
      ok(k.view, `${tag}: keyframe '${k.label}' has no view`)
      viewOk(k.view, `${tag} kf '${k.label}' view`)
      viewOk(k.magnifier ?? null, `${tag} kf '${k.label}' magnifier`)
    }
    ok(kfs.some((k) => k.magnifier), `${tag}: no magnifier keyframe`)
    ok(kfs.some((k) => k.view?.H <= 0.18), `${tag}: no main camera section close-up`)
    ok(kfs.some((k) => k.view?.H >= 2), `${tag}: no main camera overview`)
    // Captions can change faster than the viewer can follow a camera move.
    for (let i = 1; i < kfs.length; i++) {
      const prev = kfs[i - 1], next = kfs[i]
      const gap = (clock.toT(next.sec) - clock.toT(prev.sec)) * def.playSeconds
      if (gap < 1.25) ok(JSON.stringify(prev.view) === JSON.stringify(next.view), `${tag}: rapid camera move to ${next.label}`)
    }
  }
}

// ---------------------------------------------------------------------------------------------
section('4. physical ratios (§2.8)')

const rel = (a, b) => Math.abs(a - b) / Math.max(Math.abs(b), 1e-9)
const emitters = (s, kind) => s.particles.filter((e) => e.kind === kind && s.clock.sec >= e.from && s.clock.sec <= e.to)
{
  // TEWL particle rate proportional to sc.tewl (rate = tewl / baseline TEWL), so the Z1:Z2 ratio is physical
  const def = defOf('care-wash')
  const c = clockOf(def, {})
  let worst = 0
  for (let i = 0; i <= 60; i++) {
    const s = engine.evaluate('care-wash', {}, i / 60)
    const [w1, w2] = ['Z1', 'Z2'].map((z) => emitters(s, 'water-vapour').find((e) => e.zone === z))
    const [t1, t2] = ['Z1', 'Z2'].map((z) => zoneOf(s, z).fields.sc.tewl)
    worst = Math.max(worst, rel(w1.rate / w2.rate, t1 / t2), rel(w1.rate, t1 / val('tewlGPerM2H')))
  }
  ok(worst < 2e-3, `care-wash: water-vapour rate ratio deviates from TEWL ratio by ${worst}`)
  const s = evalAt('care-wash', {}, 30).s
  const m = emitters(s, 'micelle')
  ok(m.length === 2 && rel(m.find((e) => e.zone === 'Z1').rate, 2 * m.find((e) => e.zone === 'Z2').rate) < 1e-9, 'care-wash: micelle rate Z1 = 2x Z2')
  ok(emitters(s, 'steam').every((e) => e.zone === 'Z1') && emitters(s, 'steam').length === 1, 'care-wash: steam over Z1 only')
  ok(emitters(evalAt('care-wash', {}, 3 * HOUR).s, 'lamellar-release').length === 2, 'care-wash: lamellar release in both halves at 3 h')
  ok(c.toT(D5) > 0.55, 'care-wash: day 5 lies in the fast-forward segment')
}
for (const p of ['humectant', 'occlusive', 'ceramide']) {
  for (let i = 0; i <= 40; i++) {
    const s = engine.evaluate('care-winter-moisturize', { product: p }, i / 40)
    const w = emitters(s, 'water-vapour')[0]
    if (!w || rel(w.rate, s.zones[0].fields.sc.tewl / val('tewlGPerM2H')) > 2e-3) fail(`care-winter-moisturize ${p}: vapour rate != tewl / 6 at t=${i / 40}`)
  }
}
{
  const s = evalAt('care-winter-moisturize', { product: 'occlusive' }, 14 * DAY + HOUR).s
  ok(rel(s.zones[0].fields.sc.tewl, 8 * (1 - val('petrolatumTewlReduction'))) < 1e-6, 'winter occlusive: TEWL = 8 x (1 - petrolatumTewlReduction) = 0.16')
  const s0 = evalAt('care-winter-moisturize', { product: 'humectant' }, 14 * DAY + 20).s
  ok(rel(s0.zones[0].fields.surface.film.wetUm, 1 * val('sunscreenWetFilmUmPerMg')) < 1e-9, 'winter: 1 mg/cm^2 -> 10 um wet film')
  ok(emitters(evalAt('care-winter-moisturize', { product: 'humectant' }, 14 * DAY + HOUR).s, 'humectant').length === 1, 'winter humectant: glycerin particles after application')
  ok(emitters(evalAt('care-winter-moisturize', { product: 'ceramide' }, 14 * DAY + HOUR).s, 'lipid-bead').length === 1, 'winter ceramide: lipid beads after application')
}
{
  // UV dose: UVI 7 x 25 mW/m^2 x 3600 s / 100 J/m^2 = 6.3 SED = 2.1 MED (MED 3.0 SED)
  const sed = (7 * val('uviUnitMwPerM2') * 3600) / 1000 / val('sedJPerM2')
  const s60 = evalAt('care-sun-unprotected', {}, 60 * MIN).s
  ok(rel(s60.gauges.find((g) => g.id === 'uv-sed').value, sed) < 1e-4 && rel(sed, 6.3) < 1e-9, `sun: dose ${sed} SED`)
  ok(rel(s60.gauges.find((g) => g.id === 'uv-med').value, sed / val('medSed')) < 1e-4, 'sun: MED = SED / medSed')
  ok(rel(s60.zones[0].fields.epi.pp64, 1 / val('cpdTo64ppRatio')) < 1e-9, 'sun: 6-4PP = CPD / cpdTo64ppRatio at the end of exposure')
  const pp = (h) => evalAt('care-sun-unprotected', {}, 60 * MIN + h * HOUR).s.zones[0].fields.epi.pp64
  ok(rel(pp(val('pp64HalfLifeH')) / pp(0), 0.5) < 1e-6, 'sun: 6-4PP half-life = pp64HalfLifeH')
  const cp = (h) => evalAt('care-sun-unprotected', {}, 60 * MIN + h * HOUR).s.zones[0].fields.epi.cpd
  ok(Math.abs(cp(val('cpdHalfLifeH')) - 0.5) < 0.02, `sun: CPD about halved after cpdHalfLifeH (${cp(val('cpdHalfLifeH')).toFixed(3)})`)
  const s24 = evalAt('care-sun-unprotected', {}, 25 * HOUR).s.zones[0].fields.epi
  ok(rel(s24.langerhans, 1 - val('langerhansDepletionAfter2Med')) < 1e-9 && rel(s24.sunburnPerMm, val('sunburnCellsPerMm')) < 1e-9, 'sun: Langerhans depletion and sunburn cells from §2.8')
  // erythema peaks erythemaTimesH[1] after the exposure; the tan peaks at tanPeakDays
  let best = [0, 0]
  for (let h = 1; h <= 72; h += 0.25) {
    const e = evalAt('care-sun-unprotected', {}, 60 * MIN + h * HOUR).s.zones[0].fields.surface.erythema
    if (e > best[0]) best = [e, h]
  }
  ok(Math.abs(best[1] - val('erythemaTimesH')[1]) <= 0.5, `sun: erythema peaks at +${best[1]} h`)
  let mel = [0, 0]
  for (let d = 3; d <= 42; d += 0.25) {
    const m = evalAt('care-sun-unprotected', {}, d * DAY).s.zones[0].fields.epi.melanin
    if (m > mel[0]) mel = [m, d]
  }
  ok(Math.abs(mel[1] - val('tanPeakDays')) <= 0.25, `sun: tan peaks on day ${mel[1]}`)
  const sP = evalAt('care-sun-unprotected', {}, 30 * MIN).s
  ok(emitters(sP, 'uv-b').length === 1 && emitters(sP, 'uv-a').length === 1 && emitters(evalAt('care-sun-unprotected', {}, 2 * HOUR).s, 'uv-b').length === 0, 'sun: UV photons only during exposure')
}
for (const swim of ['reapply', 'no-reapply']) {
  const v = { swim }
  const s0 = evalAt('care-sunscreen', v, 0).s
  ok(rel(zoneOf(s0, 'Z1').fields.surface.film.wetUm, val('sunscreenTestMgPerCm2') * val('sunscreenWetFilmUmPerMg')) < 1e-9 && rel(zoneOf(s0, 'Z2').fields.surface.film.wetUm, val('sunscreenRealMgPerCm2') * val('sunscreenWetFilmUmPerMg')) < 1e-9, `sunscreen ${swim}: wet film = mg/cm^2 x 10 um`)
  const s = evalAt('care-sunscreen', v, 75 * MIN).s
  const [c1, c2] = ['Z1', 'Z2'].map((z) => zoneOf(s, z).fields.epi.cpd)
  const [p1, p2] = ['Z1', 'Z2'].map((z) => zoneOf(s, z).fields.surface.film.spf)
  ok(rel(c1, 1 / p1) < 1e-9 && rel(c2, 1 / p2) < 1e-9, `sunscreen ${swim}: CPD after 60 min of sun = 1/SPF of the unprotected load`)
  ok(rel(c2 / c1, p1 / p2) < 1e-9 && rel(c2 / c1, 3) < 1e-9, `sunscreen ${swim}: thin half takes 3x the damage`)
  ok(rel(s.props.transmission.Z1, 1 / 30) < 1e-9 && rel(s.props.transmission.Z2, 1 / 10) < 1e-9, `sunscreen ${swim}: transmission props = 1/SPF`)
  const sedRate = (7 * val('uviUnitMwPerM2')) / 1000 / val('sedJPerM2')
  ok(rel(s.gauges.find((g) => g.id === 'med-Z1').value, (3600 * sedRate) / 30 / val('medSed')) < 1e-3, `sunscreen ${swim}: dose gauge = SED / SPF / MED`)
  const sp = evalAt('care-sunscreen', v, 30 * MIN).s
  const uv = emitters(sp, 'uv-b')
  ok(uv.length === 2 && uv[0].rate === uv[1].rate, `sunscreen ${swim}: same incident photon rate on both halves`)
}
{
  const s = evalAt('care-sunscreen', { swim: 'no-reapply' }, 150 * MIN).s
  ok(rel(zoneOf(s, 'Z1').fields.surface.film.spf, 0.2 * 30) < 1e-9 && rel(zoneOf(s, 'Z2').fields.surface.film.spf, 0.2 * 10) < 1e-9, 'sunscreen no-reapply: SPF scales with the 20 % of film left')
  ok(emitters(evalAt('care-sunscreen', { swim: 'no-reapply' }, 128 * MIN).s, 'uv-b').length === 0, 'sunscreen no-reapply: no UV counted during the swim')
}
{
  let worst = 0
  for (let d = 151; d < 250; d += 3) {
    const s = evalAt('care-twenty-summers', {}, 4 * YEAR + d * DAY).s
    const [m1, m2] = ['Z1', 'Z2'].map((z) => zoneOf(s, z).fields.dermis.mmp)
    if (m1 > 0) worst = Math.max(worst, rel(m2 / m1, 0.15))
    const sc = emitters(s, 'mmp-scissor')
    if (sc.length) worst = Math.max(worst, rel(sc.find((e) => e.zone === 'Z2').rate / sc.find((e) => e.zone === 'Z1').rate, 0.15))
  }
  ok(worst < 1e-3, `twenty-summers: Z2 MMP and scissor rate = 0.15 x Z1 (worst ${worst})`)
  ok(zoneOf(evalAt('care-twenty-summers', {}, 4 * YEAR + 40 * DAY).s, 'Z1').fields.dermis.mmp === 0, 'twenty-summers: no MMP pulse in winter')
}

// ---------------------------------------------------------------------------------------------
section('5. captions, caveats, sources, labels, exit() cleanliness')

const words = (s) => s.trim().split(/\s+/).filter(Boolean).length
for (const id of IDS) {
  const def = defOf(id)
  for (const v of combos(def)) {
    for (const k of keyframesOf(def, resolveVariants(def, v))) ok(words(k.caption ?? '') <= 18 && words(k.caption ?? '') > 0, `${id}: caption over 18 words or empty: '${k.caption}'`)
  }
  for (const c of def.caveats) ok(words(c) <= 30, `${id}: caveat over 30 words: '${c}'`)
  ok(def.caveats.length > 0, `${id}: no caveats`)
  for (const src of def.sources) {
    ok(APPENDIX_IDS.has(src), `${id}: source '${src}' not in SPEC Appendix A`)
    if (Object.keys(SOURCES).length) ok(src in SOURCES, `${id}: source '${src}' not in data/sources.js`)
  }

  for (const v of combos(def)) {
    const tag = `${id} ${JSON.stringify(v)}`
    const ctx = createHeadlessContext()
    const anchorsBefore = ctx.anchors.list().length
    const eng = createEngine({ env: ctx.env, bus: ctx.bus, ctx })
    registerAll(eng)
    eng.setScenario(id, v)
    const want = SCENARIO_LABELS_34[id] ?? []
    const have = ctx.labels.list()
    ok(want.every((l) => have.includes(l)), `${tag}: §3.4 labels ${want} not all registered (have ${have})`)
    // scenario-only chips (SPEC-ERRATA QC, scenario engineer): the twenty-summers AK patch (QC SC-14)
    const SCENARIO_ONLY = ['tw-ak']
    ok(have.every((l) => LABEL_IDS.has(l) || SCENARIO_ONLY.includes(l)), `${tag}: registered a label id outside §3`)
    ok(ctx.micro.pins().length > 0, `${tag}: no bricks pinned for the magnifier`)
    eng.setTime(0.5)
    eng.setScenario('anatomy-tour')
    ok(ctx.labels.list().length === 0, `${tag}: labels left after exit: ${ctx.labels.list()}`)
    ok(ctx.micro.pins().filter((p) => p.id !== 'anatomy-tour').length === 0, `${tag}: pins left after exit`)
    ok(ctx.anchors.list().length === anchorsBefore, `${tag}: anchors left after exit`)
    ok(ctx.scenarioLayer.children.length === 0, `${tag}: props left in scenarioLayer`)
    ok(eng.leaks.length === 0, `${tag}: engine leak report ${eng.leaks}`)
    eng.dispose()
  }
}
{
  // props are posed purely from the state (browser-only pose, exercised here on the headless ctx)
  const ctx = createHeadlessContext()
  const eng = createEngine({ env: ctx.env, bus: ctx.bus, ctx })
  registerAll(eng)
  eng.setScenario('care-wash')
  defOf('care-wash').pose(ctx, eng.evaluate('care-wash', {}, 0.2), 0)
  const chips = ctx.scenarioLayer.children
  ok(chips.length === 2 && chips.every((c) => c.layers.mask === 1 << 4), 'care-wash: two pH chips on layers 4')
  const col = chips[0].material.color.getHexString()
  defOf('care-wash').pose(ctx, eng.evaluate('care-wash', {}, 0), 0)
  ok(chips[0].material.color.getHexString() !== col, 'care-wash: chip colour follows pH')
  const warm = defOf('care-wash').warmup()
  ok(warm.length === 2 && warm.every((m, i) => m.material === chips[i].material), 'care-wash: warmup() meshes carry the prop materials')
  warm[0].geometry.dispose()
  eng.dispose()
}

// ---------------------------------------------------------------------------------------------
section('5b. independent review probes (SPEC-ERRATA WP6-R1..R7)')

{
  const Zf = (s, z) => zoneOf(s, z)?.fields
  const logGrid = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a * Math.pow(b / a, i / n))
  // R1: an AK zone never carries tumour.kind 'ak' without atypical cells, and atypia stays in the lower third (§7.3)
  let akOk = true
  for (let i = 0; i <= 2000; i++) {
    const ak = Zf(engine.evaluate('care-twenty-summers', {}, i / 2000), 'Z3')
    if (ak && ((ak.tumour.kind === 'ak') !== ak.epi.atypia > 0.01 || ak.epi.atypia > 0.34)) akOk = false
  }
  ok(akOk, 'care-twenty-summers: AK kind without atypia, or atypia beyond the lower third')
  // protected side never worse than the unprotected side; collagen never recovers without treatment
  let order = true
  let prev = [1, 1]
  for (let i = 0; i <= 2000; i++) {
    const s = engine.evaluate('care-twenty-summers', {}, i / 2000)
    const a = Zf(s, 'Z1').dermis
    const b = Zf(s, 'Z2').dermis
    if (a.collagen > b.collagen + 1e-12 || a.elastosis + 1e-12 < b.elastosis || a.collagen > prev[0] + 1e-12 || b.collagen > prev[1] + 1e-12) order = false
    prev = [a.collagen, b.collagen]
  }
  ok(order, 'care-twenty-summers: protected side worse, or collagen rising')
  // R2: every highlighted §3.4 label is registered by that scenario's own enter()
  for (const id of IDS) {
    const def = defOf(id)
    const ctx = createHeadlessContext()
    def.enter(ctx, resolveVariants(def, {}))
    const have = ctx.labels.list()
    def.exit(ctx)
    const s34 = new Set(Object.values(SCENARIO_LABELS_34).flat())
    for (const v of combos(def)) {
      for (const k of keyframesOf(def, resolveVariants(def, v))) {
        for (const h of k.highlights ?? []) if (s34.has(h)) ok(have.includes(h), `${id}: highlights §3.4 '${h}' without registering it`)
      }
    }
  }
  // R3: humectant hydration shows in sc.waterOuter: up at +1 h, down again by +24 h, table anchors kept
  const wo = (sec) => read(evalAt('care-winter-moisturize', { product: 'humectant' }, sec).s, 'Z0', 'sc.waterOuter')
  ok(wo(T14 + HOUR) > wo(T14) + 0.05 && wo(T14 + DAY) < wo(T14 + HOUR), 'care-winter-moisturize: waterOuter ignores the humectant')
  // sunburn: CPD only falls after the exposure; 6-4PP <= CPD / 3; erythema peaks 12-24 h after; tan peaks day 7-10
  let mono = true
  let pk = [0, 0]
  let tan = [0, 0]
  let last = Infinity
  for (const sec of logGrid(HOUR, 42 * DAY, 600)) {
    const f = Zf(evalAt('care-sun-unprotected', {}, sec).s, 'Z0')
    if (f.epi.cpd > last + 1e-12 || f.epi.pp64 > f.epi.cpd / 3 + 1e-9) mono = false
    last = f.epi.cpd
    if (f.surface.erythema > pk[1]) pk = [sec, f.surface.erythema]
    if (f.epi.melanin > tan[1]) tan = [sec, f.epi.melanin]
  }
  ok(mono, 'care-sun-unprotected: CPD rises after the sun, or 6-4PP above CPD/3')
  ok((pk[0] - HOUR) / HOUR >= 12 && (pk[0] - HOUR) / HOUR <= 24, `care-sun-unprotected: erythema peak at +${((pk[0] - HOUR) / HOUR).toFixed(1)} h`)
  ok(tan[0] / DAY >= 7 && tan[0] / DAY <= 10, `care-sun-unprotected: tan peak on day ${(tan[0] / DAY).toFixed(1)}`)
  // sunscreen: the thin film never has less CPD than the label film; the label-dose side never reddens
  for (const swim of ['reapply', 'no-reapply']) {
    let good = true
    for (const sec of logGrid(60, 48 * HOUR, 500)) {
      const s = evalAt('care-sunscreen', { swim }, sec).s
      const a = Zf(s, 'Z1')
      const b = Zf(s, 'Z2')
      if (b.epi.cpd + 1e-12 < a.epi.cpd || a.surface.erythema > 0 || a.epi.sunburnPerMm > 0) good = false
    }
    ok(good, `care-sunscreen ${swim}: thin film safer than label film, or label side burns`)
  }
  // retinoids never thin the living epidermis nor thicken the SC (§7.3 myth)
  for (const start of ['photoaged', 'young']) {
    let good = true
    for (let i = 0; i <= 400; i++) {
      const f = Zf(engine.evaluate('care-retinoid', { start }, i / 400), 'Z0')
      if (f.epi.viableUm < 57 - 1e-9 || f.sc.thicknessUm > 18 + 1e-9) good = false
    }
    ok(good, `care-retinoid ${start}: thins the living epidermis or thickens the SC`)
  }
  // soap side is never less alkaline nor less leaky than the syndet side
  let wash = true
  for (const sec of logGrid(1, 12 * DAY, 800)) {
    const s = evalAt('care-wash', {}, sec).s
    if (Zf(s, 'Z1').sc.pH + 1e-9 < Zf(s, 'Z2').sc.pH || Zf(s, 'Z1').sc.tewl + 1e-9 < Zf(s, 'Z2').sc.tewl) wash = false
  }
  ok(wash, 'care-wash: syndet side more alkaline or leakier than the soap side')
  // R5: the variant labels describe what each option shows
  const sw = defOf('care-sunscreen').variants[0].options
  ok(!/after swimming/i.test(sw.find((o) => o.value === 'reapply').label), 'care-sunscreen: reapply option implies a swim it does not show')
}

// ---------------------------------------------------------------------------------------------
section('5c. scenario QC (SPEC-ERRATA QC, scenario engineer)')
{
  const S = (id, v, sec) => evalAt(id, v, sec).s
  // SC-09: the SC magnifiers look at the stack face-on in section
  for (const sec of [30, 10 * MIN, 30 * MIN, 3 * HOUR, 12 * DAY]) ok(/^face:-y:x=-0\.6:d=0\.012$/.test(S('care-wash', {}, sec).magnifier?.target ?? ''), `SC-09 care-wash ${sec}s: face-on SC magnifier`)
  ok(S('care-wash', {}, 30).props.magnifierToggle.options.some((o) => o.view.target === 'face:-y:x=0.6:d=0.012'), 'SC-09 care-wash: syndet toggle face-on at x = 0.6')
  for (const product of ['humectant', 'occlusive', 'ceramide']) ok(S('care-winter-moisturize', { product }, 14 * DAY + HOUR).magnifier?.target === 'face:-y:x=0.3:d=0.012', `SC-09 winter ${product}: face-on SC magnifier`)
  // SC-15: flakes lie flat within the hour for every product; occlusive water swells the outer cells a little
  for (const product of ['humectant', 'occlusive', 'ceramide']) {
    const f = S('care-winter-moisturize', { product }, 14 * DAY + HOUR).zones[0].fields
    ok(f.sc.flakes <= 0.08 + 1e-9, `SC-15 winter ${product} +1 h: flakes flat (${f.sc.flakes})`)
  }
  ok(Math.abs(S('care-winter-moisturize', { product: 'occlusive' }, 14 * DAY + HOUR).zones[0].fields.sc.swelling - 1.1) < 1e-9, 'SC-15 winter occlusive +1 h: swelling 1.1')
  // SC-13: retinoid main view shows the surface and the radial face
  ok(S('care-retinoid', {}, 14 * DAY).view.H >= 4 && Array.isArray(S('care-retinoid', {}, 14 * DAY).view.target), 'SC-13 retinoid: oblique block-corner main view')
  // SC-20: no lather particles before the wash; retinoid vapour follows TEWL
  ok(S('care-wash', {}, 0).particles.every((p) => p.from >= 1 || !['micelle', 'steam'].includes(p.kind)), 'SC-20 care-wash: micelles and steam start with the wash')
  const rv = (sec) => S('care-retinoid', {}, sec).particles.find((p) => p.kind === 'water-vapour')?.rate ?? 0
  ok(rv(14 * DAY) > 1.5 * rv(0) && rv(0) > 0, `SC-20 retinoid: vapour rate follows TEWL (${rv(0)} -> ${rv(14 * DAY)})`)
  // SC-14: the twenty-summers AK patch sits on an erythematous base
  const z3 = S('care-twenty-summers', {}, 20 * YEAR).zones.find((z) => z.id === 'Z3').fields
  ok(z3.surface.erythema >= 0.3 && z3.vessels.lumen > 1.2, `SC-14 twenty-summers year 20: AK erythema ${z3.surface.erythema}, lumen ${z3.vessels.lumen.toFixed(2)}`)
  // SC-16: the summer keyframe sits where the MMP envelope is on, and the scissors are on the radial face
  const kfSummer = keyframesOf(getScenario('care-twenty-summers'), {}).find((k) => k.label === 'Summer')
  const sS = S('care-twenty-summers', {}, kfSummer.sec)
  ok(sS.zones.find((z) => z.id === 'Z1').fields.dermis.mmp === 1, 'SC-16 twenty-summers: summer keyframe at full MMP induction')
  ok(sS.particles.filter((p) => p.kind === 'mmp-scissor').every((p) => p.region.min[1] >= -5.01 && p.region.max[1] <= -4.99), 'SC-16 twenty-summers: MMP scissors on the radial face')
  // SC-18: both films are washed off by the evening after the last sun
  for (const swim of ['reapply', 'no-reapply']) {
    const end = swim === 'reapply' ? 75 * MIN : 195 * MIN
    const s24 = S('care-sunscreen', { swim }, end + 24 * HOUR)
    ok(s24.zones.slice(1).every((z) => z.fields.surface.film.kind === 'none' && z.fields.surface.film.dryUm === 0), `SC-18 sunscreen ${swim} +24 h: films gone`)
    ok(S('care-sunscreen', { swim }, end).zones.slice(1).every((z) => z.fields.surface.film.kind === 'sunscreen'), `SC-18 sunscreen ${swim}: films still on at the end of the sun`)
  }
  // SC-19: the CPD gauge says "formed" during the exposure; sunburn cells only from +6 h
  ok(/formed/.test(S('care-sun-unprotected', {}, 15 * MIN).gauges.find((g) => g.id === 'cpd').label) && /unrepaired/.test(S('care-sun-unprotected', {}, 2 * HOUR).gauges.find((g) => g.id === 'cpd').label), 'SC-19 sun: CPD gauge formed / unrepaired')
  ok(S('care-sun-unprotected', {}, 60 * MIN + 5.9 * HOUR).zones[0].fields.epi.sunburnPerMm === 0, 'SC-19 sun: no sunburn cells before +6 h')
  // UX-9: the cellular keyframes of the split scenarios frame both halves on the radial face at x = 0
  for (const [id, label] of [['care-wash', 'Wash'], ['care-wash', '3 h'], ['care-sunscreen', 'Applied'], ['care-twenty-summers', 'Year 10']]) {
    const k = keyframesOf(getScenario(id), resolveVariants(getScenario(id), {})).find((x) => x.label === label)
    ok(/^face:-y:x=0:/.test(k.view.target) && k.view.H <= 1, `UX-9 ${id} '${label}': split main view on the boundary (H ${k.view.H})`)
  }
}

section('6. source hygiene and budget')

for (const f of FILES) {
  const src = readFileSync(join(ROOT, `src/scenarios/${f}.js`), 'utf8').replace(/\/\/.*$|\/\*[\s\S]*?\*\//gm, '')
  ok(!/Math\.random|Date\.now|performance\.now|\bwindow\b|\bdocument\b/.test(src), `${f}.js uses Math.random / Date.now / window / document`)
  ok(!/\bTODO\b|\bFIXME\b/.test(src), `${f}.js has TODO/FIXME`)
}
{
  let n = 0
  const t0 = process.hrtime.bigint()
  for (const id of IDS) for (let i = 0; i < 100; i++, n++) engine.evaluate(id, {}, i / 99)
  const ms = Number(process.hrtime.bigint() - t0) / 1e6 / n
  console.log(`  evaluate (update + finalize): ${ms.toFixed(3)} ms mean over ${n}`)
  ok(ms <= 2, `evaluate mean ${ms.toFixed(3)} ms exceeds the 2 ms budget`)
}

console.log(`\nTissueFields leaves range-checked: ${usedFields.size}`)
console.log(`\n${failures ? 'FAILED' : 'OK'}: ${passes} checks passed, ${failures} failed`)
process.exit(failures ? 1 : 0)
