// src/core/contract.js — shared enums and tables (SPEC §5). Pure data, Node-importable (§5.1).
// Contract changes go through SPEC errata + a CONTRACT_VERSION bump (§5.18 step 2).

export const CONTRACT_VERSION = 3 // 2: SPEC-ERRATA WP1a-1/2, RV-2, RV-9 (surface.elevDermal; ZoneF v20-v23; uStateTex 27 x 6)
// 3: LEAD RESOLUTIONS LR-1/LR-2 (surface.elevBlister + LAYER.BLISTER; wound.regen; ZoneF v24 at texel 27; uStateTex 28 x 6)

/** §1.5: all placement and cell content are pure functions of this seed (uint32). */
export const GLOBAL_SEED = 20261221

export const MODES = Object.freeze(['anatomy', 'care', 'conditions', 'cuts'])

/** §4 order; scenarios/index.js imports exactly these 17 modules in this order. */
export const SCENARIO_IDS = Object.freeze([
  'anatomy-tour',
  'care-wash', 'care-winter-moisturize', 'care-sun-unprotected', 'care-sunscreen', 'care-retinoid', 'care-twenty-summers',
  'cond-psoriasis', 'cond-contact-dermatitis', 'cond-tinea', 'cond-folliculitis', 'cond-ak-scc', 'cond-melanoma',
  'cut-scratch', 'cut-incision', 'cut-laceration', 'cut-care-compare',
])

const enumOf = (names) => Object.freeze(Object.fromEntries(names.map((n, i) => [n, i])))

/** §5.3.3 layer classes; the integer values are shared with GLSL `sd_layerAt`. BLISTER (appended, LEAD RESOLUTION
 * LR-1) is the serous cleft of a subepidermal blister between the dermis (stack.dermTop) and the lifted epidermis
 * (stack.dej); it is empty (zero thickness) wherever surface.elevBlister is 0. */
export const LAYER_NAMES = Object.freeze(['AIR', 'FILM', 'SC', 'SG', 'SS', 'SB', 'PAPILLARY', 'RETICULAR', 'SAT', 'SF', 'DAT', 'DF', 'MUSCLE', 'BLISTER'])
export const LAYER = enumOf(LAYER_NAMES)

/** §5.3.4 wound fill classes; the integer values are shared with GLSL `sd_woundFill`. */
export const WOUND_FILL_NAMES = Object.freeze(['NONE', 'CAVITY', 'GRANULATION', 'CLOT', 'CRUST', 'DESICCATED', 'EPITHELIUM', 'SCAR'])
export const WOUND_FILL = enumOf(WOUND_FILL_NAMES)

/** Structure kinds for capsules, picking and probes (`ctx.capsules.add({kind})`). Index = texel value. */
export const KIND_NAMES = Object.freeze([
  'NONE',
  // pilosebaceous (WP3)
  'HAIR_SHAFT', 'FOLLICLE', 'INFUNDIBULUM', 'ISTHMUS', 'BULGE', 'BULB', 'HAIR_PAPILLA', 'CLUB', 'CATAGEN_CORD',
  'SEBACEOUS', 'SEBACEOUS_DUCT', 'APM', 'PALISADE',
  // eccrine (WP2)
  'ECCRINE_COIL', 'ECCRINE_DUCT', 'ACROSYRINGIUM',
  // vessels (WP2)
  'ARTERIOLE', 'VENULE', 'CAPILLARY', 'VERTICAL_ARTERIOLE', 'VERTICAL_VENULE', 'VEIN', 'BASKET',
  'LYMPH_INITIAL', 'LYMPH_COLLECTOR',
  // nerves and receptors (WP2)
  'NERVE_FASCICLE', 'CUTANEOUS_NERVE', 'TOUCH_DOME', 'RUFFINI', 'PACINIAN',
  // hypodermis (WP2)
  'FAT_LOBULE', 'SEPTUM', 'FASCIA',
  // scenario props
  'PROP',
])
export const KIND = enumOf(KIND_NAMES)

/** §5.6 instanced cell kinds (WP4). Index = per-instance kind attribute. */
export const CELL_NAMES = Object.freeze([
  'corneocyte', 'granular', 'spinous', 'basal', 'mitotic', 'melanocyte', 'langerhans', 'merkel', 'tcell', 'ienf',
  'fibroblast', 'myofibroblast', 'collagen', 'elastic', 'oxytalan', 'mast', 'macrophage', 'ddc', 'endothelial',
  'pericyte', 'rbc', 'platelet', 'neutrophil', 'lymphocyte', 'eosinophil', 'monocyte', 'adipocyte', 'eccrineClear',
  'eccrineDark', 'myoepithelial', 'sebocyte', 'bacteriaCoccus', 'bacteriaRod', 'hypha', 'spore', 'fibrin',
  'atypicalKeratinocyte', 'naevusCell', 'melanomaCell', 'sunburnCell',
])
export const CELL = enumOf(CELL_NAMES)

/** §5.8 particle kinds. */
export const PARTICLE_NAMES = Object.freeze([
  'uv-b', 'uv-a', 'water-vapour', 'steam', 'micelle', 'lipid-bead', 'humectant', 'lamellar-release', 'hapten', 'ros',
  'mmp-scissor', 'histamine', 'il17', 'tagged-cell', 'ice', 'rbc-flow', 'platelet', 'neutrophil-crawl',
  'macrophage-crawl', 'keratinocyte-crawl',
])
export const PARTICLE = Object.freeze(Object.fromEntries(PARTICLE_NAMES.map((n) => [n.toUpperCase().replace(/-/g, '_'), n])))

/** §5.4 ZoneMask kinds; the index is what `packState` writes into mask texel m0.x. */
export const ZONE_MASK_NAMES = Object.freeze(['all', 'half', 'disc', 'ring', 'band', 'blob', 'follicles', 'woundBand'])
export const ZONE_MASK = enumOf(ZONE_MASK_NAMES)
export const ZONE_PROFILE_NAMES = Object.freeze(['flat', 'dome', 'plateau'])
export const ZONE_PROFILE = enumOf(ZONE_PROFILE_NAMES)
export const MAX_ZONES = 5

export const WOUND_KIND_NAMES = Object.freeze(['abrasion-line', 'abrasion-patch', 'incision', 'laceration'])
export const WOUND_PROFILE_NAMES = Object.freeze(['V', 'U', 'flat'])
export const PALETTE_NAMES = Object.freeze(['living', 'he'])
export const MICROTOME_AXIS_NAMES = Object.freeze(['x', 'y'])

/** Allowed values of the enum/string TissueFields (switch at w > 0.5 in JS and GLSL, §5.4). Index = packed value. */
export const ENUMS = Object.freeze({
  'surface.scaleKind': Object.freeze(['fine', 'silvery', 'adherent']),
  'surface.crustKind': Object.freeze(['scab', 'serous']),
  'surface.film.kind': Object.freeze(['none', 'soap-lather', 'syndet-lather', 'humectant', 'occlusive', 'ceramide', 'sunscreen']),
  'surface.pigment.kind': Object.freeze(['none', 'lentigo', 'naevus', 'melanoma', 'pih', 'hypopigment', 'guttate']),
  'tumour.kind': Object.freeze(['none', 'ak', 'scc', 'naevus-j', 'naevus-c', 'naevus-d', 'melanoma']),
  'wound.plane': Object.freeze(['moist', 'dry']),
})

export const FOLLICLE_ROLES = Object.freeze(['anagenT', 'catagenT', 'telogenT', 'anagenV', 'telogenV'])
export const FOLLICLE_ROLE = enumOf(FOLLICLE_ROLES)

/** §5.11 event names. */
export const EVENTS = Object.freeze({
  MODE_SET: 'mode:set',
  SCENARIO_SET: 'scenario:set',
  VARIANT_SET: 'variant:set',
  TIME_SET: 'time:set',
  PLAY: 'play',
  PAUSE: 'pause',
  SCENARIO_CHANGED: 'scenario:changed',
  TIME_CHANGED: 'time:changed',
  STATE_CHANGED: 'state:changed',
  SCENARIO_KEYFRAME: 'scenario:keyframe',
  VIEW_CHANGED: 'view:changed',
  LOD_CHANGED: 'lod:changed',
  FOCUS_REQUEST: 'focus:request',
  PICK: 'pick',
  LABEL_SELECT: 'label:select',
  MAGNIFIER_RECT: 'magnifier:rect',
  SETTING_SET: 'setting:set',
  MAGNIFIER_SET: 'magnifier:set',
  QUALITY_CHANGED: 'quality:changed',
  TRUESCALE_NOTICE: 'truescale:notice',
  GL_LOST: 'gl:lost',
  GL_RESTORED: 'gl:restored',
  READY: 'ready',
})
export const EVENT_NAMES = Object.freeze(Object.values(EVENTS))

/** §5.6 LOD bands and three.js `layers` channels. */
export const LOD = Object.freeze({ L0: 0, L1: 1, L2: 2, L3: 3, PROPS: 4, MAGNIFIER: 5 })
/** [lo, hi, fadeFactor] in visible height H (mm); L0 is always on. */
export const LOD_BANDS = Object.freeze({
  1: Object.freeze([0.15, 8, 1.5]),
  2: Object.freeze([0.012, 0.9, 1.6]),
  3: Object.freeze([0, 0.08, 1.6]),
})

/** §1.3 camera presets: visible height H (mm). */
export const PRESETS = Object.freeze({ block: 20, surface: 3.2, layers: 0.75, epidermis: 0.16, cell: 0.025 })

/** §5.6 quality tiers. */
export const TIER = Object.freeze({ SOFTWARE: 0, INTEGRATED: 1, DISCRETE: 2 })
// Vertices across and along the optional wound strip. Shared by the surface and cell budget.
export const WOUND_VERTS = [[40, 128], [80, 320], [96, 384]]
export const TIER_CAPS = Object.freeze([
  Object.freeze({ renderScale: 0.5, l2Instances: 0, l2InstancesAfterZoom: 1500, triangles: 150e3, shadows: false, msaa: false, capsuleTaps: 16, particles: 600 }),
  Object.freeze({ renderScale: 0.75, l2Instances: 6000, l2InstancesAfterZoom: 6000, triangles: 600e3, shadows: true, msaa: true, capsuleTaps: 48, particles: 4000 }),
  Object.freeze({ renderScale: 1.0, l2Instances: 20000, l2InstancesAfterZoom: 20000, triangles: 1.8e6, shadows: true, msaa: true, capsuleTaps: 64, particles: 4000 }),
])

/** §5.6 infiltrate normalisation (cells per mm^3 of affected tissue at field value 1). */
export const CELL_MAX = Object.freeze({ lymph: 20000, neut: 40000, eos: 5000, macro: 15000, melanophage: 3000 })

/** §2.10 block inventory keys and exact expected counts (`__skin.inventory()`). `ienf` and `bacteriaColonies`
 * are approximate in the SPEC (~35,000, ~100); their expected values are the nominal numbers. */
export const EXPECTED_INVENTORY = Object.freeze({
  follicles: 30,
  follicleAnagenT: 5,
  follicleCatagenT: 1,
  follicleTelogenT: 14,
  follicleAnagenV: 3,
  follicleTelogenV: 7,
  hairShafts: 30,
  hairShaftsTerminal: 20,
  hairShaftsVellus: 10,
  sebaceousGlands: 30,
  arrectorPili: 30,
  palisades: 30,
  eccrineGlands: 108,
  dermalPapillae: 7000,
  capillaryLoops: 6000,
  supVascularPlexus: 1,
  deepVascularPlexus: 1,
  verticalVesselPairs: 50,
  perifollicularBaskets: 6,
  periglandularBaskets: 108,
  lymphInitialNetwork: 1,
  lymphCollectors: 4,
  supNervePlexus: 1,
  deepNervePlexus: 1,
  ienf: 35000,
  touchDomes: 1,
  merkelCells: 30,
  ruffini: 1,
  pacinian: 0, // 1 with the rare-structures toggle
  meissner: 0,
  krause: 0,
  apocrine: 0,
  apoeccrine: 0,
  glomus: 0,
  panniculusCarnosus: 0,
  satLobules: 70,
  datLobules: 16,
  cutaneousVein: 1,
  cutaneousNerve: 1,
  bacteriaColonies: 100,
})
export const INVENTORY = Object.freeze(Object.fromEntries(Object.keys(EXPECTED_INVENTORY).map((k) => [k, k])))

// ---------------------------------------------------------------------------------------------
// FIELDS: one row per TissueFields leaf (§5.4). kind 'num'|'enum'|'bool'|'array'. Ranges admit every
// §4 keyframe value (checked by tools/parity.mjs). `derived` rows are written by finalizeState only.

const row = (path, min, max, def, consumers, extra = {}) =>
  Object.freeze({ path, min, max, default: def, kind: 'num', consumers: Object.freeze(consumers), ...extra })
const enumRow = (path, def, consumers) =>
  Object.freeze({ path, min: null, max: null, default: def, kind: 'enum', values: ENUMS[path], consumers: Object.freeze(consumers) })
const boolRow = (path, def, consumers) => Object.freeze({ path, min: null, max: null, default: def, kind: 'bool', consumers: Object.freeze(consumers) })
const arrRow = (path, consumers, maxItems) =>
  Object.freeze({ path, min: null, max: null, default: Object.freeze([]), kind: 'array', maxItems, consumers: Object.freeze(consumers) })

const W24 = ['WP2', 'WP4']
export const FIELDS = Object.freeze([
  // sc
  row('sc.thicknessUm', 5, 120, 18, W24),
  row('sc.layers', 4, 64, 16, ['WP4']),
  row('sc.waterOuter', 0, 1, 0.2, ['scenario']),
  row('sc.lipidIntegrity', 0, 1, 1, ['WP4']),
  row('sc.desmoRetention', -1, 1, 0, ['WP4']),
  row('sc.edgeCurl', 0, 1, 0, ['WP4']),
  row('sc.swelling', 0.5, 2.5, 1, ['WP4']),
  row('sc.parakeratosis', 0, 1, 0, W24),
  row('sc.compaction', 0, 1, 0, ['WP4']),
  row('sc.nmf', 0, 1.5, 1, ['WP4']),
  row('sc.flakes', 0, 1, 0, W24),
  row('sc.pH', 3, 10, 4.9, ['scenario']),
  row('sc.tewl', 0, 60, 6, ['scenario']),
  // epi
  row('epi.viableUm', 20, 300, 57, W24),
  row('epi.granularLayers', 0, 6, 3, W24),
  row('epi.spongiosis', 0, 1, 0, W24),
  row('epi.microvesiclesPerMm2', 0, 100, 0, W24),
  row('epi.microvesicleUm', 0, 500, 0, W24),
  row('epi.mitosis', 0, 20, 1, ['WP4']),
  row('epi.prolifLayers', 1, 5, 1, ['scenario']),
  row('epi.transitDays', 1, 60, 40, ['WP4', 'scenario']),
  row('epi.sunburnPerMm', 0, 100, 0, ['WP4']),
  row('epi.cpd', 0, 1, 0, ['WP4']),
  row('epi.pp64', 0, 1, 0, ['WP4']),
  row('epi.atypia', 0, 1, 0, W24),
  row('epi.bm', 0, 1, 1, W24),
  row('epi.melanin', 0, 3, 1, W24),
  row('epi.ipd', 0, 1, 0, W24),
  row('epi.dendricity', 0.5, 3, 1, ['WP4']),
  row('epi.transfer', 0, 3, 1, ['WP4']),
  row('epi.melanocytes', 0, 3, 1, ['WP4']),
  row('epi.langerhans', 0, 2, 1, ['WP4']),
  row('epi.lymphoExo', 0, 1000, 0, ['WP4']),
  row('epi.neutroSC', 0, 50, 0, ['WP4']),
  row('epi.kogoj', 0, 1, 0, ['WP4']),
  row('epi.spinousLayers', 2, 40, 4, ['WP4'], { derived: true }), // finalizeState: max(2, round((viable-12-3g)/9)); viable 300 -> 32
  // dej
  row('dej.halfAmpUm', 0, 200, 20, W24),
  row('dej.regularity', 0, 1, 0.3, W24),
  row('dej.flatten', 0, 1, 0, W24),
  // dermis
  row('dermis.papillaryUm', 20, 400, 150, W24),
  row('dermis.reticularMm', 0.3, 2, 1.05, W24),
  row('dermis.edema', 0, 1, 0, W24),
  row('dermis.collagen', 0, 1.5, 1, W24),
  row('dermis.collagenIII', 0, 1, 0.12, ['WP4', 'WP2']),
  row('dermis.scar', 0, 1, 0, W24),
  row('dermis.elastosis', 0, 1, 0, W24),
  row('dermis.grenzUm', 0, 200, 80, W24),
  row('dermis.elastic', 0, 1.5, 1, ['WP4']),
  row('dermis.fibroActivity', 0, 3, 1, ['WP4']),
  row('dermis.fibroCollapse', 0, 1, 0, ['WP4', 'WP2']),
  row('dermis.mmp', 0, 1, 0, ['WP4']),
  row('dermis.mastDegran', 0, 1, 0, ['WP4']),
  row('dermis.infiltrate.lymph', 0, 1, 0, ['WP4']),
  row('dermis.infiltrate.neut', 0, 1, 0, ['WP4']),
  row('dermis.infiltrate.eos', 0, 1, 0, ['WP4']),
  row('dermis.infiltrate.macro', 0, 1, 0, ['WP4']),
  row('dermis.infiltrate.melanophage', 0, 1, 0, ['WP4']),
  row('dermis.verticalStreaks', 0, 1, 0, ['WP2']),
  // vessels
  row('vessels.lumen', 0.5, 4, 1, W24),
  row('vessels.loopHeight', 0.5, 6, 1, ['WP2']),
  row('vessels.tortuosity', 0, 1, 0, ['WP2']),
  row('vessels.plexusDilation', 0.5, 3, 1, ['WP2']),
  row('vessels.leak', 0, 1, 0, ['WP4', 'WP2']),
  row('vessels.perfusion', 0, 2, 1, ['WP2']),
  row('vessels.angiogenesis', 0, 1, 0, W24),
  row('vessels.telangiectasia', 0, 1, 0, ['WP2']),
  row('vessels.auspitz', 0, 1, 0, ['WP2']),
  // surface
  row('surface.erythema', 0, 1, 0, ['WP2']),
  row('surface.pallor', 0, 1, 0, ['WP2']),
  row('surface.extraElevUm', 0, 2000, 0, ['WP1', 'WP2']),
  row('surface.elevDermal', 0, 1, 0, ['WP1', 'WP2', 'WP4']), // SPEC-ERRATA RV-2: share of extraElevUm carried by the dermis
  row('surface.elevBlister', 0, 1, 0, ['WP1', 'WP2', 'WP4']), // LR-1: share of extraElevUm that is a subepidermal fluid cleft
  row('surface.gloss', 0, 1, 0, ['WP2']),
  enumRow('surface.film.kind', 'none', W24),
  row('surface.film.wetUm', 0, 50, 0, ['WP1', 'WP2', 'WP4']),
  row('surface.film.dryUm', 0, 30, 0, ['WP1', 'WP2', 'WP4']),
  row('surface.film.wet', 0, 1, 0, ['WP1', 'WP2', 'WP4']),
  row('surface.film.spf', 0, 100, 0, W24),
  row('surface.film.pooling', 0, 1, 0, ['WP1', 'WP2', 'WP4']),
  row('surface.scale', 0, 1, 0, W24),
  enumRow('surface.scaleKind', 'fine', ['WP2']),
  row('surface.crustUm', 0, 500, 0, ['WP2']),
  enumRow('surface.crustKind', 'scab', ['WP2']),
  row('surface.fissures', 0, 1, 0, ['WP2']),
  row('surface.reliefDepth', 0, 4, 1, ['WP2']),
  row('surface.vesiclesPerCm2', 0, 200, 0, ['WP2']),
  row('surface.vesicleMm', 0, 5, 1.5, ['WP2']),
  enumRow('surface.pigment.kind', 'none', ['WP2']),
  row('surface.pigment.amount', 0, 1, 0, ['WP2']),
  row('surface.pigment.mottling', 0, 1, 0, ['WP2']),
  arrRow('surface.pigment.spots', ['WP2'], 8),
  // hair
  row('hair.apm', 0, 1, 0, ['WP3', 'WP1']),
  row('hair.apmAmbient', 0, 1, 0, ['WP3']),
  row('hair.cutAtMm', 0, 20, null, ['WP3'], { nullable: true }),
  row('hair.present', 0, 1, 1, ['WP3', 'WP2']),
  // follicle
  arrRow('follicle.ids', ['WP3'], 30),
  row('follicle.pustule', 0, 1, 0, ['WP3', 'WP4']),
  row('follicle.halo', 0, 1, 0, ['WP2']),
  row('follicle.plug', 0, 1, 0, ['WP3']),
  // microbes
  row('microbes.sEpi', 0, 5, 1, ['WP4']),
  row('microbes.sAureus', 0, 1, 0, ['WP4']),
  row('microbes.hyphae', 0, 2, 0, ['WP4']),
  row('microbes.spores', 0, 1, 0, ['WP4']),
  // tumour
  enumRow('tumour.kind', 'none', W24),
  row('tumour.depthMm', 0, 6, 0, W24),
  row('tumour.radiusMm', 0, 10, 0, W24),
  row('tumour.nests', 0, 1, 0, W24),
  row('tumour.pagetoid', 0, 1, 0, W24),
  row('tumour.pearls', 0, 1, 0, W24),
  row('tumour.ulcer', 0, 1, 0, W24),
  row('tumour.maturation', 0, 1, 0, W24),
  row('tumour.mitoses', 0, 1, 0, W24),
  row('tumour.exoUm', 0, 2000, 0, W24),
  // wound (zone fields; geometry is state.wound)
  row('wound.gape', 0, 1, 0, ['WP1']),
  row('wound.bleed', 0, 1, 0, W24),
  row('wound.clot', 0, 1, 0, ['WP1', 'WP4']),
  row('wound.retract', 0, 1, 0, ['WP1']),
  row('wound.crust', 0, 1, 0, ['WP1', 'WP2']),
  row('wound.crustUm', 0, 500, 0, ['WP1', 'WP2']),
  row('wound.reepi', 0, 1, 0, ['WP1', 'WP4']),
  enumRow('wound.plane', 'moist', ['WP1']),
  row('wound.depthLossUm', 0, 200, 0, ['WP1']),
  row('wound.granulation', 0, 1, 0, ['WP1', 'WP4']),
  row('wound.contraction', 0, 1, 0, ['WP1']),
  row('wound.angiogenesis', 0, 1, 0, ['WP4', 'WP2']),
  row('wound.collagen', 0, 1, 0, ['WP1', 'WP4']),
  row('wound.typeIII', 0, 1, 0.12, ['WP4']),
  row('wound.myofib', 0, 1, 0, ['WP4']),
  row('wound.maturity', 0, 1, 0, ['WP1', 'WP2']),
  row('wound.infection', 0, 1, 0, ['WP4', 'WP2']),
  boolRow('wound.sutured', false, ['scenario']),
  row('wound.tensile', 0, 1, 1, ['scenario']),
  row('wound.islandMm', 0, 5, 0, ['WP1']),
  row('wound.regen', 0, 1, 0, ['WP1', 'WP2', 'WP4']), // LR-2: fraction of the cavity depth restored by non-scarring regeneration
])

export const FIELDS_BY_PATH = Object.freeze(Object.fromEntries(FIELDS.map((f) => [f.path, f])))
