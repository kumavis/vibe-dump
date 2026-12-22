// src/core/fields.js — TissueFields defaults (SPEC §5.4) and leaf accessors compiled from contract FIELDS.
// Pure, Node-importable. Kept separate from state.js so zones/pack/state have no import cycle.

import { FIELDS } from './contract.js'

/** Fresh TissueFields with exactly the §5.4 defaults, plus the errata leaves listed in ERRATA_LEAVES. */
export function defaultFields() {
  return {
    sc: { thicknessUm: 18, layers: 16, waterOuter: 0.2, lipidIntegrity: 1, desmoRetention: 0,
          edgeCurl: 0, swelling: 1, parakeratosis: 0, compaction: 0, nmf: 1, flakes: 0, pH: 4.9, tewl: 6 },
    epi: { viableUm: 57, granularLayers: 3, spongiosis: 0, microvesiclesPerMm2: 0, microvesicleUm: 0,
           mitosis: 1, prolifLayers: 1, transitDays: 40, sunburnPerMm: 0, cpd: 0, pp64: 0,
           atypia: 0, bm: 1, melanin: 1,
           ipd: 0, dendricity: 1, transfer: 1, melanocytes: 1, langerhans: 1, lymphoExo: 0,
           neutroSC: 0, kogoj: 0 },
    dej: { halfAmpUm: 20, regularity: 0.3, flatten: 0 },
    dermis: { papillaryUm: 150, reticularMm: 1.05, edema: 0, collagen: 1, collagenIII: 0.12, scar: 0,
              elastosis: 0, grenzUm: 80, elastic: 1, fibroActivity: 1, fibroCollapse: 0, mmp: 0, mastDegran: 0,
              infiltrate: { lymph: 0, neut: 0, eos: 0, macro: 0, melanophage: 0 },
              verticalStreaks: 0 },
    vessels: { lumen: 1, loopHeight: 1, tortuosity: 0, plexusDilation: 1, leak: 0, perfusion: 1,
               angiogenesis: 0, telangiectasia: 0, auspitz: 0 },
    surface: { erythema: 0, pallor: 0, extraElevUm: 0, elevDermal: 0 /* SPEC-ERRATA RV-2 */, elevBlister: 0 /* LR-1 */, gloss: 0,
               film: { kind: 'none', wetUm: 0, dryUm: 0, wet: 0, spf: 0, pooling: 0 },
               scale: 0, scaleKind: 'fine', crustUm: 0, crustKind: 'scab',
               fissures: 0, reliefDepth: 1, vesiclesPerCm2: 0, vesicleMm: 1.5,
               pigment: { kind: 'none', amount: 0, mottling: 0, spots: [] } },
    hair: { apm: 0, apmAmbient: 0, cutAtMm: null, present: 1 },
    follicle: { ids: [], pustule: 0, halo: 0, plug: 0 },
    microbes: { sEpi: 1, sAureus: 0, hyphae: 0, spores: 0 },
    tumour: { kind: 'none', depthMm: 0, radiusMm: 0,
              nests: 0, pagetoid: 0, pearls: 0, ulcer: 0, maturation: 0, mitoses: 0, exoUm: 0 },
    wound: { gape: 0, bleed: 0, clot: 0, retract: 0, crust: 0, crustUm: 0, reepi: 0, plane: 'moist',
             depthLossUm: 0, granulation: 0, contraction: 0, angiogenesis: 0, collagen: 0, typeIII: 0.12,
             myofib: 0, maturity: 0, infection: 0, sutured: false, tensile: 1,
             islandMm: 0, regen: 0 /* LR-2 */ },
  }
}

/** TissueFields leaves added by SPEC errata (absent from the frozen §5.4 literal; tools/parity.mjs compares the rest
 * with the SPEC text verbatim). */
export const ERRATA_LEAVES = Object.freeze({ 'surface.elevDermal': 'RV-2', 'surface.elevBlister': 'LR-1', 'wound.regen': 'LR-2' })

function compileLeaf(f) {
  const keys = f.path.split('.')
  const last = keys[keys.length - 1]
  const parent = keys.slice(0, -1)
  const getParent = (o) => {
    let p = o
    for (const k of parent) {
      p = p?.[k]
      if (p === undefined || p === null) return undefined
    }
    return p
  }
  return Object.freeze({
    ...f,
    keys: Object.freeze(keys),
    get: (o) => getParent(o)?.[last],
    set: (o, v) => {
      let p = o
      for (const k of parent) {
        if (p[k] === undefined || p[k] === null) p[k] = {}
        p = p[k]
      }
      p[last] = v
    },
  })
}

/** Compiled FIELDS rows with fast get/set. */
export const LEAVES = Object.freeze(FIELDS.map(compileLeaf))
export const LEAF = Object.freeze(Object.fromEntries(LEAVES.map((l) => [l.path, l])))

/** Read a dotted path from any object (undefined when missing). */
export function getPath(o, path) {
  const l = LEAF[path]
  if (l) return l.get(o)
  let p = o
  for (const k of path.split('.')) {
    if (p === undefined || p === null) return undefined
    p = p[k]
  }
  return p
}

/** Write a dotted path, creating intermediate objects. */
export function setPath(o, path, v) {
  const l = LEAF[path]
  if (l) return l.set(o, v)
  const keys = path.split('.')
  let p = o
  for (let i = 0; i < keys.length - 1; i++) {
    if (p[keys[i]] === undefined || p[keys[i]] === null) p[keys[i]] = {}
    p = p[keys[i]]
  }
  p[keys[keys.length - 1]] = v
}

/** Deep clone of JSON-like data (plain objects, arrays, primitives). */
export function cloneJson(v) {
  if (v === null || typeof v !== 'object') return v
  if (Array.isArray(v)) return v.map(cloneJson)
  const o = {}
  for (const k of Object.keys(v)) o[k] = cloneJson(v[k])
  return o
}

export const cloneFields = cloneJson
