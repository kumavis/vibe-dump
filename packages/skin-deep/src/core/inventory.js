// src/core/inventory.js — ctx.inventory: counts behind __skin.inventory() (SPEC §2.10, §5.15, §5.16).
// Builders call ctx.inventory.add(INVENTORY.key, n) for what they actually build; tools compare the result with
// EXPECTED_INVENTORY. layoutInventory() gives the counts implied by the layout alone (used by tools/parity.mjs).
// Pure, Node-importable.

import { INVENTORY, EXPECTED_INVENTORY } from './contract.js'
import { val } from '../data/anatomy.js'
import { DEV } from './state.js'

export { INVENTORY, EXPECTED_INVENTORY }

/** createInventory() -> { add(key, n = 1), set(key, n), get(key), all(), reset() }. */
export function createInventory({ dev = DEV } = {}) {
  const counts = new Map()
  const check = (key) => {
    if (!(key in INVENTORY)) {
      if (dev) throw new Error(`inventory: unknown key '${key}'`)
      return false
    }
    return true
  }
  return {
    add(key, n = 1) {
      if (check(key)) counts.set(key, (counts.get(key) ?? 0) + n)
    },
    set(key, n) {
      if (check(key)) counts.set(key, n)
    },
    get: (key) => counts.get(key) ?? 0,
    all: () => Object.fromEntries([...counts.entries()].sort(([a], [b]) => (a < b ? -1 : 1))),
    reset: () => counts.clear(),
  }
}

/** Counts implied by a Layout (and the analytic lattices) for every §2.10 row. */
export function layoutInventory(layout, { showRare = false } = {}) {
  const roles = (r) => layout.follicles.filter((f) => f.role === r).length
  const area = 100 // mm^2, the block
  return {
    follicles: layout.follicles.length,
    follicleAnagenT: roles('anagenT'),
    follicleCatagenT: roles('catagenT'),
    follicleTelogenT: roles('telogenT'),
    follicleAnagenV: roles('anagenV'),
    follicleTelogenV: roles('telogenV'),
    hairShafts: layout.follicles.length,
    hairShaftsTerminal: layout.follicles.filter((f) => f.terminal).length,
    hairShaftsVellus: layout.follicles.filter((f) => !f.terminal).length,
    sebaceousGlands: layout.follicles.length * val('sebaceousPerFollicle'),
    arrectorPili: layout.follicles.length,
    palisades: layout.follicles.length,
    eccrineGlands: layout.eccrine.length,
    dermalPapillae: Math.round(val('papillaDensityPerMm2') * area),
    capillaryLoops: Math.round(val('capillaryLoopsPerMm2') * area),
    supVascularPlexus: 1,
    deepVascularPlexus: 1,
    verticalVesselPairs: layout.vesselPairs.length,
    perifollicularBaskets: layout.perifollicularBaskets.length,
    periglandularBaskets: layout.eccrine.length,
    lymphInitialNetwork: 1,
    lymphCollectors: layout.lymphCollectors.length,
    supNervePlexus: 1,
    deepNervePlexus: 1,
    ienf: Math.round(val('ienfEntryPerMm2') * area),
    touchDomes: layout.touchDome ? val('touchDomes') : 0,
    merkelCells: layout.touchDome ? layout.touchDome.merkelCells : 0,
    ruffini: layout.ruffini ? val('ruffiniEndings') : 0,
    pacinian: showRare ? 1 : val('pacinianDefault'),
    meissner: val('meissnerCorpuscles'),
    krause: val('krauseBulbs'),
    apocrine: 0,
    apoeccrine: 0,
    glomus: val('glomusBodies'),
    panniculusCarnosus: val('panniculusCarnosus'),
    satLobules: layout.fatSeedsSat.length,
    datLobules: layout.fatSeedsDat.length,
    cutaneousVein: layout.vein ? 1 : 0,
    cutaneousNerve: layout.cutNerve ? 1 : 0,
    bacteriaColonies: layout.bacteriaColonies.length,
  }
}

/** Mismatches between an inventory and the expected §2.10 counts: [{ key, expected, actual }]. */
export function compareInventory(actual, expected = EXPECTED_INVENTORY, { showRare = false } = {}) {
  const out = []
  for (const [key, exp] of Object.entries(expected)) {
    const e = key === 'pacinian' && showRare ? 1 : exp
    const a = actual[key] ?? 0
    if (a !== e) out.push({ key, expected: e, actual: a })
  }
  return out
}
