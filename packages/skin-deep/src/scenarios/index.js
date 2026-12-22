// src/scenarios/index.js — WP1. Imports the 17 scenario modules (fixed list, SPEC §4 order) and registers them
// (§5.10, §5.17). Re-exports the registry functions of core/engine.js. Node-importable.

import { SCENARIO_IDS } from '../core/contract.js'
import { registerScenario, listScenarios, getScenario } from '../core/engine.js'

import anatomyTour from './anatomy-tour.js'
import careWash from './care-wash.js'
import careWinterMoisturize from './care-winter-moisturize.js'
import careSunUnprotected from './care-sun-unprotected.js'
import careSunscreen from './care-sunscreen.js'
import careRetinoid from './care-retinoid.js'
import careTwentySummers from './care-twenty-summers.js'
import condPsoriasis from './cond-psoriasis.js'
import condContactDermatitis from './cond-contact-dermatitis.js'
import condTinea from './cond-tinea.js'
import condFolliculitis from './cond-folliculitis.js'
import condAkScc from './cond-ak-scc.js'
import condMelanoma from './cond-melanoma.js'
import cutScratch from './cut-scratch.js'
import cutIncision from './cut-incision.js'
import cutLaceration from './cut-laceration.js'
import cutCareCompare from './cut-care-compare.js'

export { registerScenario, listScenarios, getScenario }

/** The 17 scenario defs in fixed §4 order. */
export const SCENARIOS = Object.freeze([
  anatomyTour,
  careWash, careWinterMoisturize, careSunUnprotected, careSunscreen, careRetinoid, careTwentySummers,
  condPsoriasis, condContactDermatitis, condTinea, condFolliculitis, condAkScc, condMelanoma,
  cutScratch, cutIncision, cutLaceration, cutCareCompare,
])

SCENARIOS.forEach((d, i) => {
  if (d.id !== SCENARIO_IDS[i]) throw new Error(`scenarios/index.js: module ${i} has id '${d.id}', expected '${SCENARIO_IDS[i]}'`)
})

/** Register all 17 defs with the engine (idempotent). */
export function registerAll(engine) {
  for (const d of SCENARIOS) (engine?.register ?? registerScenario)(d)
  return SCENARIOS
}
