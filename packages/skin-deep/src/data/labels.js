// src/data/labels.js — WP5. SPEC §3 label tables, transcribed verbatim, plus WP5 display metadata.
//
// ROWS are the §3.1-§3.3 table rows as written: [id, display name, description, anchor, kind, priority, owner, band].
// The owner column is kept verbatim; its "[minH, maxH]" overrides (hair-cuticle, hair-cortex) become minH/maxH and
// its "(shown only in cut scenarios)" note becomes `requires: 'rstl'`. The truescale row has no anchor (a UI badge).
// SCENARIO_LABELS are the §3.4 rows keyed by id in the LEAD RESOLUTION LR-4 shape { id, text, description, band,
// registeredBy } (no anchor / kind / priority: the scenario supplies them when it registers the label in enter()).
// META adds what the tables do not carry and the UI needs: the structure-index group, the §2 keys whose values the
// info card shows (with an "estimate" badge when conf. is L), the sources (the Appendix A ids of those §2 rows, plus a
// few Appendix A ids named in the research reports for that structure), a focus height for click-to-focus, and
// `numbers`: how a number in the description that is not literally a §2 value derives from one (QC audit, §3).
// tools/check-wp5.mjs re-parses SPEC §3 and asserts every row, word count, number and anchor.
// Pure data: Node-importable, no window/document (§5.1).

import { A } from './anatomy.js'

/** §3 band ranges in visible height H (mm); opacity fades over the outer 25 % of each range (log H). */
export const BANDS = Object.freeze({ macro: Object.freeze([3, 60]), meso: Object.freeze([0.12, 6]), cell: Object.freeze([0.004, 0.6]) })
/** §3 default priorities per band (rows give their own). */
export const DEFAULT_PRIORITY = Object.freeze({ macro: 6, meso: 5, cell: 4 })
/** Occlusion kinds (§3): face, surface, interior, free, cell; '-' = UI badge (truescale). */
export const LABEL_KINDS = Object.freeze(['face', 'surface', 'interior', 'free', 'cell', '-'])

// prettier-ignore
const ROWS = [
  // §3.1 macro band
  ['hair-terminal', 'Hair shaft', 'Dead keratin, about 0.045 mm wide. Strawberry blonde because its cortex holds little melanin, mostly red-yellow pheomelanin.', 'F01.shaft@4', 'free', 8, 'WP3', 'macro'],
  ['hair-vellus', 'Vellus hair', 'A fine, nearly invisible hair under 0.03 mm wide; its short follicle stays in the dermis.', 'F20.shaft@0.8', 'free', 4, 'WP3', 'macro'],
  ['surface', 'Skin surface', 'Fine furrows divide the surface into tiny polygons; hairs emerge where furrows cross, sweat pores open on the plateaus.', 'surf:-2.2,1.4', 'surface', 6, 'WP2', 'macro'],
  ['epidermis', 'Epidermis', 'The outer cell layer: 0.075 mm here, under 1 % of this block. It has nerves but no blood vessels.', 'face:-y:x=0:d=0.04', 'face', 9, 'WP2', 'macro'],
  ['dermis', 'Dermis', 'About 1.2 mm of collagen and elastic fibres that make skin strong; it holds vessels, nerves, glands and follicles.', 'face:-y:x=-2.5:d=0.7', 'face', 9, 'WP2', 'macro'],
  ['hypodermis', 'Subcutaneous fat', 'Lobules of fat cells separated by fibrous walls. It insulates, cushions and stores energy, and varies most between people.', 'face:-y:x=-1:d=2.4', 'face', 9, 'WP2', 'macro'],
  ['superficial-fascia', 'Superficial fascia', 'A thin membrane splitting the fat into an outer honeycomb layer and a deeper, looser sliding layer.', 'face:-y:x=2:d=3.78', 'face', 5, 'WP2', 'macro'],
  ['deep-fascia', 'Deep fascia', 'A tough sheet of crossed collagen layers wrapping the forearm muscles.', 'face:-y:x=-3:d=5.1', 'face', 6, 'WP2', 'macro'],
  ['muscle', 'Extensor muscle', 'Skeletal muscle whose fibres run along the forearm; it straightens the wrist and fingers.', 'face:-y:x=0:d=7.5', 'face', 7, 'WP2', 'macro'],
  ['vein', 'Cutaneous vein', 'A small surface vein of the forearm\'s venous network, running in the fat. Not every square centimetre has one.', 'VEIN0@0', 'interior', 5, 'WP2', 'macro'],
  ['cutaneous-nerve', 'Cutaneous nerve', 'A branch of the posterior antebrachial cutaneous nerve carrying touch, pain and temperature from this skin.', 'NERVE0@1', 'interior', 5, 'WP2', 'macro'],
  ['fat-septum', 'Fibrous septa', 'Collagen walls tying skin to deeper fascia; they carry the vessels and nerves that feed the skin.', 'face:-x:y=1:d=2.0', 'face', 4, 'WP2', 'macro'],
  ['rstl', 'Relaxed skin tension lines', 'Skin here is under slight tension around the arm; cuts running along the arm gape more.', 'surf:3.5,-3.5', 'surface', 3, 'WP2 (shown only in cut scenarios)', 'macro'],
  ['truescale', 'True scale', 'Everything in this block is drawn at its real size. Zoom in to find the smaller structures.', null, '-', 9, 'WP5', 'macro'],
  // §3.2 meso band
  ['stratum-corneum', 'Stratum corneum', 'About 16 layers of flattened dead cells glued by lipids: the skin\'s water barrier.', 'face:-y:x=0.4:d=0.009', 'face', 7, 'WP2', 'meso'],
  ['dej', 'Dermo-epidermal junction', 'A gently wavy boundary; here the waves are shallow, unlike the deep ridges of palm skin.', 'face:-y:x=0.8:d=0.075', 'face', 6, 'WP2', 'meso'],
  ['dermal-papilla', 'Dermal papilla', 'A small bump of dermis pushing up into the epidermis, carrying a capillary loop.', 'face:-y:x=1.1:d=0.065', 'face', 5, 'WP2', 'meso'],
  ['papillary-dermis', 'Papillary dermis', 'Loose, fine collagen just under the epidermis, rich in capillaries and nerve endings.', 'face:-y:x=1.6:d=0.15', 'face', 5, 'WP2', 'meso'],
  ['reticular-dermis', 'Reticular dermis', 'Thick interwoven collagen bundles, the bulk of the dermis and of skin strength.', 'face:-y:x=-1.2:d=0.7', 'face', 5, 'WP2', 'meso'],
  ['sup-plexus', 'Superficial vascular plexus', 'A flat net of small arterioles and venules at the base of the papillary dermis; it feeds the capillary loops.', 'face:-y:x=2.2:d=0.24', 'face', 6, 'WP2', 'meso'],
  ['deep-plexus', 'Deep vascular plexus', 'Larger dermal vessels at the dermis-fat border, linked to the superficial net by vertical vessels.', 'face:-y:x=-2.2:d=1.25', 'face', 5, 'WP2', 'meso'],
  ['vertical-vessels', 'Connecting vessels', 'Arterioles rising and venules descending between the two plexuses, often beside follicles and glands.', 'VP00', 'interior', 4, 'WP2', 'meso'],
  ['capillary-loop', 'Capillary loop', 'A hairpin capillary inside one papilla; blood cells pass in single file. It stops below the epidermis.', 'loop:nearest', 'interior', 6, 'WP2', 'meso'],
  ['lymphatic', 'Lymphatic vessel', 'Thin-walled vessels that drain excess tissue fluid; they start just below the capillary loops.', 'LYC0', 'interior', 4, 'WP2', 'meso'],
  ['nerve-plexus', 'Dermal nerve plexus', 'Bundles of nerve fibres following the vessels; fine branches climb into the epidermis.', 'face:-y:x=3.1:d=0.18', 'face', 4, 'WP2', 'meso'],
  ['follicle-anagen', 'Growing hair follicle', 'An actively growing follicle, slanted in the skin; its bulb reaches the dermis-fat border.', 'F00.infundibulum', 'interior', 7, 'WP3', 'meso'],
  ['hair-bulb', 'Hair bulb', 'Rapidly dividing cells around a dermal papilla build the hair; pigment cells here colour it.', 'F00.bulb', 'interior', 6, 'WP3', 'meso'],
  ['hair-papilla', 'Follicle dermal papilla', 'A small cluster of signalling cells and capillaries at the base of the follicle that controls hair growth.', 'F00.papilla', 'interior', 4, 'WP3', 'meso'],
  ['follicle-telogen', 'Resting follicle', 'Most forearm follicles are resting: short, shallow, holding a club hair until a new hair pushes it out.', 'F06.club', 'interior', 6, 'WP3', 'meso'],
  ['club-hair', 'Club hair', 'A resting hair with a white, brush-like root and no pigment, anchored at bulge level.', 'F06.club', 'interior', 4, 'WP3', 'meso'],
  ['follicle-catagen', 'Regressing follicle', 'A follicle shrinking upward at the end of growth; its lower part is breaking down.', 'F05.mid', 'interior', 3, 'WP3', 'meso'],
  ['bulge', 'Follicle bulge', 'Stem-cell niche where the arrector pili attaches; these cells regrow the hair and help heal wounds.', 'F00.bulge', 'interior', 5, 'WP3', 'meso'],
  ['infundibulum', 'Follicle opening', 'The upper follicle canal, lined by skin-like epithelium; sebum and the hair leave through it.', 'F00.orifice', 'interior', 4, 'WP3', 'meso'],
  ['sebaceous-gland', 'Sebaceous gland', 'A small oil gland emptying into the follicle; forearm glands are tiny compared with the face.', 'F00.sebaceous', 'interior', 6, 'WP3', 'meso'],
  ['arrector-pili', 'Arrector pili muscle', 'A strand of smooth muscle from the bulge to the upper dermis; it raises the hair in goosebumps.', 'F00.apm', 'interior', 6, 'WP3', 'meso'],
  ['palisade', 'Lanceolate nerve endings', 'A palisade of nerve endings around each follicle neck that senses hair movement.', 'F00.palisade', 'interior', 5, 'WP3', 'meso'],
  ['eccrine-coil', 'Eccrine sweat gland', 'A coiled tube at the dermis-fat border that makes watery sweat for cooling.', 'E000.coil', 'interior', 6, 'WP2', 'meso'],
  ['eccrine-duct', 'Sweat duct', 'A two-cell-thick tube carrying sweat straight up through the dermis.', 'E000.duct@0.6', 'interior', 4, 'WP2', 'meso'],
  ['acrosyringium', 'Spiral sweat duct', 'The duct spirals through the epidermis and opens directly on the surface, never into a follicle.', 'E000.acro', 'interior', 4, 'WP2', 'meso'],
  ['sweat-pore', 'Sweat pore', 'The surface opening of an eccrine duct, on the plateaus between furrows.', 'E000.pore', 'surface', 4, 'WP2', 'meso'],
  ['touch-dome', 'Merkel touch dome', 'A slightly raised patch beside a hair, packed with Merkel cells that sense sustained pressure. Uncommon.', 'TD0', 'surface', 5, 'WP2', 'meso'],
  ['ruffini', 'Ruffini ending (debated)', 'A stretch-sensing capsule. Evidence for them in human hairy skin is weak, so this one is marked uncertain.', 'RU0', 'interior', 3, 'WP2', 'meso'],
  ['pacinian', 'Pacinian corpuscle (rare)', 'A vibration sensor common in palms; rare under forearm skin. Shown only with "rare structures" on.', 'PC0', 'interior', 3, 'WP2', 'meso'],
  ['fat-lobule', 'Fat lobule', 'A packet of fat cells wrapped in a thin septum with its own small vessels.', 'face:-x:y=-1:d=2.2', 'face', 4, 'WP2', 'meso'],
  // §3.3 cell band
  ['corneocyte', 'Corneocyte', 'A dead, flat, keratin-filled cell about 38 times wider than thick; layers overlap like shingles.', 'brick:corneocyte', 'cell', 6, 'WP4', 'cell'],
  ['lipid-lamellae', 'Lipid mortar', 'Stacked ceramide, cholesterol and fatty-acid sheets between corneocytes that stop water escaping.', 'brick:corneocyte', 'cell', 5, 'WP4', 'cell'],
  ['corneodesmosome', 'Corneodesmosome', 'Rivets holding corneocytes together; enzymes dissolve them near the surface so single cells shed invisibly.', 'brick:corneocyte', 'cell', 3, 'WP4', 'cell'],
  ['granular-cell', 'Granular cell', 'A flattened cell filling with keratohyalin granules and lipid packets as it prepares to die.', 'brick:granular', 'cell', 5, 'WP4', 'cell'],
  ['tight-junction', 'Tight-junction layer', 'Seals between cells of the middle granular layer form a second, inner barrier.', 'brick:granular', 'cell', 3, 'WP4', 'cell'],
  ['lamellar-body', 'Lamellar body', 'Tiny lipid packets released at the top of the granular layer to build the barrier mortar.', 'brick:granular', 'cell', 3, 'WP4', 'cell'],
  ['spinous-cell', 'Spinous keratinocyte', 'A keratinocyte linked to its neighbours by desmosomes, flattening as it moves upward.', 'brick:spinous', 'cell', 6, 'WP4', 'cell'],
  ['desmosome', 'Desmosome', 'A spot-weld joining neighbouring keratinocytes. Slide "spines" are desmosomes pulled out as cells shrink in processing.', 'brick:spinous', 'cell', 3, 'WP4', 'cell'],
  ['basal-cell', 'Basal keratinocyte', 'Column-shaped dividing cells on the basement membrane that renew the epidermis.', 'brick:basal', 'cell', 6, 'WP4', 'cell'],
  ['mitosis', 'Dividing cell', 'Only about 3 in 1,000 basal cells are dividing at any moment.', 'brick:mitotic', 'cell', 3, 'WP4', 'cell'],
  ['melanocyte', 'Melanocyte', 'A pigment cell in the basal layer whose branches hand melanin to about 36 keratinocytes.', 'brick:melanocyte', 'cell', 7, 'WP4', 'cell'],
  ['melanin-cap', 'Melanin cap', 'Melanin granules gathered over a keratinocyte nucleus like a parasol, shading its DNA from UV.', 'brick:basal', 'cell', 5, 'WP4', 'cell'],
  ['langerhans', 'Langerhans cell', 'An immune sentinel in the middle epidermis that samples invaders and carries their fragments to lymph nodes.', 'brick:langerhans', 'cell', 6, 'WP4', 'cell'],
  ['merkel-cell', 'Merkel cell', 'A touch-sensing cell on the basement membrane paired with a nerve disc.', 'brick:merkel', 'cell', 4, 'WP4', 'cell'],
  ['ienf', 'Free nerve ending', 'Bare nerve fibres reaching into the epidermis that sense pain, itch, heat, cold and gentle stroking.', 'brick:ienf', 'cell', 5, 'WP4', 'cell'],
  ['basement-membrane', 'Basement membrane', 'A sheet about 0.0001 mm thick anchoring epidermis to dermis; drawn at least 1 pixel wide.', 'brick:basal', 'cell', 5, 'WP4', 'cell'],
  ['fibroblast', 'Fibroblast', 'Spindle-shaped cell that makes and remodels collagen and elastic fibres.', 'brick:fibroblast', 'cell', 6, 'WP4', 'cell'],
  ['collagen', 'Collagen bundle', 'Wavy bundles of collagen fibrils woven like a basket; they give skin tensile strength.', 'brick:collagen', 'cell', 5, 'WP4', 'cell'],
  ['elastic-fibre', 'Elastic fibre', 'Thin branching fibres that let skin recoil after stretching.', 'brick:elastic', 'cell', 4, 'WP4', 'cell'],
  ['mast-cell', 'Mast cell', 'Granule-packed immune cell near vessels; its histamine causes itch and swelling in hives and allergy.', 'brick:mast', 'cell', 5, 'WP4', 'cell'],
  ['macrophage', 'Macrophage', 'A large scavenger cell that engulfs debris and microbes.', 'brick:macrophage', 'cell', 4, 'WP4', 'cell'],
  ['t-cell', 'T cell', 'A resident memory lymphocyte; skin holds about twice as many T cells as the blood.', 'brick:tcell', 'cell', 3, 'WP4', 'cell'],
  ['endothelial', 'Endothelial cell', 'A thin cell lining the capillary; its nucleus bulges into the lumen.', 'brick:endothelial', 'cell', 4, 'WP4', 'cell'],
  ['pericyte', 'Pericyte', 'A contractile cell wrapping the capillary wall.', 'brick:pericyte', 'cell', 2, 'WP4', 'cell'],
  ['rbc', 'Red blood cell', 'A flexible disc about 0.008 mm across that bends to squeeze through capillaries.', 'brick:rbc', 'cell', 5, 'WP4', 'cell'],
  ['adipocyte', 'Fat cell', 'One large lipid droplet with a thin rim of cytoplasm; packed cells become polyhedral.', 'brick:adipocyte', 'cell', 5, 'WP4', 'cell'],
  ['eccrine-cells', 'Clear and dark cells', 'Sweat-making cells of the coil, wrapped by contractile myoepithelial cells.', 'brick:eccrine', 'cell', 3, 'WP4', 'cell'],
  ['sebocyte', 'Sebocyte', 'Gland cell that fills with lipid, then bursts to release sebum.', 'brick:sebocyte', 'cell', 3, 'WP4', 'cell'],
  ['hair-cuticle', 'Hair cuticle', 'Overlapping flat scales on the shaft surface, free edges pointing to the tip.', 'F01.shaft@0.2', 'free', 4, 'WP3 ([0.004, 0.3])', 'cell'],
  ['hair-cortex', 'Hair cortex', 'Spindle keratin cells carrying sparse, mostly round pheomelanin granules.', 'F01.shaft@0.2', 'free', 3, 'WP3 ([0.004, 0.15])', 'cell'],
  ['s-epidermidis', 'Staphylococcus epidermidis', 'A harmless resident bacterium; on dry forearm skin it is sparse, in small clusters.', 'brick:bacteria', 'cell', 3, 'WP4', 'cell'],
]

/** Structure-index groups, in display order. */
export const LABEL_GROUPS = Object.freeze([
  { id: 'surface', name: 'Surface and hair' },
  { id: 'epidermis', name: 'Epidermis' },
  { id: 'dermis', name: 'Dermis' },
  { id: 'vessels', name: 'Vessels and nerves' },
  { id: 'adnexa', name: 'Follicles and glands' },
  { id: 'deep', name: 'Fat, fascia and muscle' },
  { id: 'scenario', name: 'In this scenario' },
  { id: 'about', name: 'About this model' },
])

// META: group, values [[§2 key, short label]], extra Appendix A sources, focus H (mm), number derivations, and
// `slide`: the label names a layer that runs across the whole face, so when its §3 anchor point is out of view the
// overlay may slide the anchor along the face (same depth) into view (the anchor in the table is one point of it);
// on a `surf:` anchor (`surface`) it slides over the skin top. `alt`: the structure exists many times in the block
// (30 follicles, 108 sweat glands, 50 vessel pairs, 4 lymph collectors); the §3 anchor names one instance, and when
// that instance is not visible on screen (outside the view, under a panel, outside the block such as F00's bulb,
// SPEC-ERRATA WP3-5) the overlay labels the nearest visible instance of the same part instead:
// { from: layout list, where?: role filter, part?: anchor part, params?: anchor params tried in order }.
// prettier-ignore
const META = {
  // macro
  'hair-terminal': { alt: { from: 'follicles', where: 'terminal', part: 'shaft', params: [4, 2, 1, 0.5] }, group: 'surface', focusH: 6, values: [['terminalShaftUm', 'Shaft width'], ['terminalLengthMm', 'Length above the skin']], sources: ['itowakamatsu2011', 'valverde1995'] },
  'hair-vellus': { alt: { from: 'follicles', where: 'vellus', part: 'shaft', params: [0.8, 0.4] }, group: 'surface', focusH: 2, values: [['vellusShaftUm', 'Shaft width'], ['vellusLengthMm', 'Length above the skin']], numbers: { '0.03': 'vellus definition: under 30 um wide (vellusShaftUm 20 um is under it)' } },
  surface: { slide: true, group: 'surface', focusH: 3.2, values: [['polygonSizeMm', 'Polygon size'], ['furrowPrimaryDepthUm', 'Main furrow depth']] },
  epidermis: { slide: true, group: 'epidermis', focusH: 0.6, values: [['epidermisTotalUm', 'Thickness'], ['viableEpidermisUm', 'Living cell layers']], numbers: { '1': 'epidermisTotalUm 75 um / blockDepthMm 10 mm = 0.75 %, under 1 %' } },
  dermis: { slide: true, group: 'dermis', focusH: 3, values: [['dermisTotalMm', 'Thickness'], ['papillaryDermisUm', 'Papillary layer']] },
  hypodermis: { slide: true, group: 'deep', focusH: 8, values: [['hypodermisMm', 'Thickness (this person)'], ['adipocyteUm', 'Fat cell diameter']] },
  'superficial-fascia': { slide: true, group: 'deep', focusH: 3, values: [['superficialFasciaMm', 'Thickness']] },
  'deep-fascia': { slide: true, group: 'deep', focusH: 3, values: [['deepFasciaMm', 'Thickness']], sources: ['stecco2008'] },
  muscle: { slide: true, group: 'deep', focusH: 10, values: [['muscleFibreUm', 'Fibre diameter']] },
  vein: { group: 'vessels', focusH: 8, values: [['cutaneousVeinOdMm', 'Outer diameter']] },
  'cutaneous-nerve': { group: 'vessels', focusH: 6, values: [['cutaneousNerveOdMm', 'Diameter']] },
  'fat-septum': { group: 'deep', focusH: 6, values: [['satSeptumUm', 'Wall thickness']], sources: ['nakajima2004'] },
  rstl: { group: 'surface', focusH: 20, values: [], sources: ['borges1984'], requires: 'rstl' },
  truescale: { group: 'about', focusH: null, values: [] },
  // meso
  'stratum-corneum': { slide: true, group: 'epidermis', focusH: 0.15, values: [['scThicknessUm', 'Thickness'], ['scLayers', 'Cell layers']] },
  dej: { slide: true, group: 'epidermis', focusH: 0.4, values: [['dejHalfAmplitudeUm', 'Wave height (half)']] },
  'dermal-papilla': { group: 'dermis', focusH: 0.4, values: [['papillaDensityPerMm2', 'Papillae per mm\u00b2'], ['capillaryLoopsPerMm2', 'Capillary loops per mm\u00b2']] },
  'papillary-dermis': { slide: true, group: 'dermis', focusH: 0.6, values: [['papillaryDermisUm', 'Thickness']] },
  'reticular-dermis': { slide: true, group: 'dermis', focusH: 2, sources: ['ueda2019'], values: [['reticularDermisMm', 'Thickness'], ['collagenBundleReticularUm', 'Collagen bundle width']] },
  'sup-plexus': { slide: true, group: 'vessels', focusH: 1.2, values: [['superficialPlexusDepthMm', 'Depth'], ['supArterioleOdUm', 'Arteriole diameter']] },
  'deep-plexus': { slide: true, group: 'vessels', focusH: 2, values: [['deepPlexusDepthMm', 'Depth'], ['deepVenuleOdUm', 'Venule diameter']] },
  'vertical-vessels': { alt: { from: 'vesselPairs' }, group: 'vessels', focusH: 2, values: [['verticalVesselPairs', 'Pairs in this block']] },
  'capillary-loop': { group: 'vessels', focusH: 0.3, values: [['capillaryLoopsPerMm2', 'Loops per mm\u00b2'], ['capillaryLumenUm', 'Lumen']] },
  lymphatic: { alt: { from: 'lymphCollectors' }, group: 'vessels', focusH: 1.2, values: [['lymphInitialOdUm', 'Initial vessel diameter']], sources: ['skobe2000'] },
  'nerve-plexus': { slide: true, group: 'vessels', focusH: 1.2, values: [['superficialNervePlexusDepthMm', 'Depth'], ['dermalFascicleUm', 'Bundle diameter']] },
  'follicle-anagen': { alt: { from: 'follicles', where: 'anagen', part: 'infundibulum' }, group: 'adnexa', focusH: 2.5, values: [['anagenFollicleLengthMm', 'Length along its axis'], ['follicleTiltDeg', 'Tilt']] },
  'hair-bulb': { alt: { from: 'follicles', where: 'anagen', part: 'bulb' }, group: 'adnexa', focusH: 0.6, values: [['bulbDiameterUm', 'Diameter']] },
  'hair-papilla': { alt: { from: 'follicles', part: 'papilla' }, group: 'adnexa', focusH: 0.4, values: [['hairPapillaUm', 'Size (w, h)']], sources: ['elliott1999'] },
  'follicle-telogen': { alt: { from: 'follicles', where: 'telogen', part: 'mid' }, group: 'adnexa', focusH: 1, values: [['telogenFollicleLengthMm', 'Length'], ['telogenDays', 'Resting phase']] },
  'club-hair': { alt: { from: 'follicles', where: 'telogen', part: 'club' }, group: 'adnexa', focusH: 0.6, values: [['telogenClubDepthMm', 'Club depth']] },
  'follicle-catagen': { alt: { from: 'follicles', where: 'catagen', part: 'mid' }, group: 'adnexa', focusH: 1.5, values: [['catagenFollicleLengthMm', 'Length'], ['catagenDays', 'Duration']] },
  bulge: { alt: { from: 'follicles', part: 'bulge' }, group: 'adnexa', focusH: 0.8, values: [['bulgeAlongAxisUm', 'Distance down the follicle']], sources: ['cotsarelis1990', 'ito2005'] },
  infundibulum: { alt: { from: 'follicles', part: 'orifice' }, group: 'adnexa', focusH: 0.8, values: [['infundibulumLengthUm', 'Length'], ['orificeUm', 'Opening']] },
  'sebaceous-gland': { alt: { from: 'follicles', part: 'sebaceous' }, group: 'adnexa', focusH: 0.8, values: [['sebaceousSizeUm', 'Size'], ['forearmSebumRelative', 'Sebum vs forehead']] },
  'arrector-pili': { alt: { from: 'follicles', part: 'apm' }, group: 'adnexa', focusH: 1, values: [['apmLengthMm', 'Length'], ['apmWidthUm', 'Width (base, top)']], sources: ['fujiwara2011', 'elsevierapm', 'ezure2022'] },
  palisade: { alt: { from: 'follicles', part: 'palisade' }, group: 'adnexa', focusH: 0.6, values: [['palisadeEndingsPerFollicle', 'Endings per follicle']], sources: ['li2011'] },
  'eccrine-coil': { alt: { from: 'eccrine', part: 'coil' }, group: 'adnexa', focusH: 1, values: [['eccrineDensityPerCm2', 'Glands per cm\u00b2'], ['eccrineCoilDepthMm', 'Coil depth'], ['eccrineCoilDiameterMm', 'Coil diameter']] },
  'eccrine-duct': { alt: { from: 'eccrine', part: 'duct', params: [0.6, 0.9, 0.3] }, group: 'adnexa', focusH: 1, values: [['eccrineDuctOdUm', 'Duct diameter']] },
  acrosyringium: { alt: { from: 'eccrine', part: 'acro' }, group: 'adnexa', focusH: 0.4, values: [['acrosyringiumTurns', 'Turns (living layers, horny layer)']] },
  'sweat-pore': { alt: { from: 'eccrine', part: 'pore' }, group: 'surface', focusH: 0.4, values: [['sweatPoreUm', 'Pore diameter']] },
  'touch-dome': { group: 'surface', focusH: 0.8, values: [['touchDomeDiameterMm', 'Diameter'], ['merkelPerDome', 'Merkel cells']] },
  ruffini: { group: 'vessels', focusH: 2, values: [['ruffiniSizeMm', 'Size (l, w)'], ['ruffiniEndings', 'In this block']] },
  pacinian: { group: 'vessels', focusH: 2.5, values: [['pacinianSizeMm', 'Size'], ['pacinianDefault', 'Usually in a block this size']], requires: 'showRare' },
  'fat-lobule': { group: 'deep', focusH: 4, values: [['satLobuleMm', 'Lobule size'], ['adipocyteUm', 'Fat cell diameter']] },
  // cell
  corneocyte: { group: 'epidermis', focusH: 0.06, values: [['corneocyteFaceUm', 'Width'], ['corneocyteThicknessUm', 'Thickness']], numbers: { '38': 'corneocyteFaceUm 38 um across vs about 1 um (corneocyteThicknessUm 1.05) thick' } },
  'lipid-lamellae': { group: 'epidermis', focusH: 0.03, values: [['scLipidGapUm', 'Mortar thickness']] },
  corneodesmosome: { group: 'epidermis', focusH: 0.03, values: [['corneodesmosomeTopFraction', 'Left in the top layers']], sources: ['haftek2001', 'milstone2004'] },
  'granular-cell': { group: 'epidermis', sources: ['koehler2011', 'lboukili2023'], focusH: 0.06, values: [['granularLayers', 'Layers'], ['keratohyalinUm', 'Granule size']] },
  'tight-junction': { group: 'epidermis', focusH: 0.05, values: [['granularLayers', 'Granular layers']], sources: ['furuse2002', 'kubo2009'] },
  'lamellar-body': { group: 'epidermis', focusH: 0.03, values: [['lamellarBodyUm', 'Size']], sources: ['elias1991'] },
  'spinous-cell': { group: 'epidermis', sources: ['koehler2011', 'lboukili2023'], focusH: 0.06, values: [['spinousLayers', 'Layers'], ['spinousLowerCellUm', 'Cell size (w, h)']] },
  desmosome: { group: 'epidermis', focusH: 0.03, values: [['desmosomeUm', 'Size']], sources: ['garrod2008'] },
  'basal-cell': { group: 'epidermis', sources: ['koehler2011', 'lboukili2023'], focusH: 0.06, values: [['basalCellUm', 'Cell size (w, h)'], ['basalDensityPerMm2', 'Cells per mm\u00b2']] },
  mitosis: { group: 'epidermis', focusH: 0.06, values: [['mitoticIndex', 'Dividing fraction'], ['basalCycleHours', 'Cell cycle']], numbers: { '3': 'mitoticIndex 0.003 = 3 in 1,000', '1,000': 'mitoticIndex 0.003 = 3 in 1,000' } },
  melanocyte: { group: 'epidermis', focusH: 0.05, values: [['melaninUnitKeratinocytes', 'Keratinocytes served'], ['melanocyteDensityPerMm2', 'Per mm\u00b2']] },
  'melanin-cap': { group: 'epidermis', focusH: 0.04, values: [['melanosomeUm', 'Melanosome size']] },
  langerhans: { group: 'epidermis', focusH: 0.06, values: [['langerhansPerMm2', 'Per mm\u00b2'], ['langerhansBodyUm', 'Cell body']] },
  'merkel-cell': { group: 'epidermis', focusH: 0.05, values: [['merkelCellUm', 'Size']], sources: ['moll2005'] },
  ienf: { group: 'epidermis', focusH: 0.06, values: [['ienfEntryPerMm2', 'Fibres per mm\u00b2'], ['ienfDiameterUm', 'Fibre diameter']], sources: ['lauria2010'] },
  'basement-membrane': { group: 'epidermis', focusH: 0.03, values: [['basementMembraneUm', 'Thickness']], sources: ['borradori1999', 'keene1987'], numbers: { '1': 'the §1.2 minimum-coverage line rule (>= 1 device px), a drawing rule, not a §2 value' } },
  fibroblast: { group: 'dermis', focusH: 0.12, values: [['fibroblastRestingUm', 'Size (l, w)'], ['fibroblastPapillaryPerMm3', 'Per mm\u00b3 (papillary)']] },
  collagen: { group: 'dermis', focusH: 0.12, sources: ['ueda2019'], values: [['collagenBundleReticularUm', 'Bundle width'], ['collagenCrimpUm', 'Wave length']] },
  'elastic-fibre': { group: 'dermis', focusH: 0.08, sources: ['ueda2019'], values: [['elasticFibreUm', 'Fibre diameter']] },
  'mast-cell': { group: 'dermis', focusH: 0.08, values: [['mastCellUm', 'Size'], ['mastCellPerMm3', 'Per mm\u00b3']] },
  macrophage: { group: 'dermis', focusH: 0.08, values: [['macrophageUm', 'Size'], ['macrophagePerMm3', 'Per mm\u00b3']] },
  't-cell': { group: 'dermis', focusH: 0.06, values: [['skinTCellsPerMm2', 'Per mm\u00b2 of skin']] },
  endothelial: { group: 'vessels', focusH: 0.05, values: [['endothelialCellUm', 'Length']] },
  pericyte: { group: 'vessels', focusH: 0.05, values: [['pericyteCoverage', 'Wall covered']] },
  rbc: { group: 'vessels', focusH: 0.03, values: [['rbcUm', 'Diameter, rim']] },
  adipocyte: { group: 'deep', focusH: 0.4, values: [['adipocyteUm', 'Diameter']] },
  'eccrine-cells': { group: 'adnexa', focusH: 0.12, values: [['eccrineSecretoryOdUm', 'Tubule diameter'], ['eccrineClearDarkRatio', 'Clear-cell share']] },
  sebocyte: { group: 'adnexa', focusH: 0.1, values: [['sebocyteUm', 'Size (young, mature)'], ['sebocyteTransitDays', 'Life span']] },
  'hair-cuticle': { group: 'surface', focusH: 0.06, values: [['cuticleLayers', 'Scale layers'], ['cuticleScaleSpacingUm', 'Scale spacing']], sources: ['robbinsHair'] },
  'hair-cortex': { group: 'surface', focusH: 0.05, values: [['cortexCellUm', 'Cell size (l, w)'], ['pheomelanosomeUm', 'Pigment granule']], sources: ['robbinsHair', 'itowakamatsu2011'] },
  's-epidermidis': { group: 'surface', focusH: 0.02, values: [['sEpidermidisPerCm2', 'Per cm\u00b2']], sources: ['grice2009'] },
}

/**
 * WP5 display metadata the overlay merges under a label's def by id (the §3 rows themselves stay verbatim):
 * - nudgeUm [right, down]: drawn this far (um) from the instance anchor, screen-right and down in z (QC UX-20: the
 *   lipid mortar at a corneocyte plate's overlapping edge, corneodesmosomes part way along its underside; both are in
 *   the 0.6 um gap under the plate; the corneocyte itself keeps the plate centre). True positions on the same cell, so
 *   labels sharing one `brick:` anchor (§3.3) no longer share one dot.
 * - where { path, min }: a `brick:` instance qualifies only where the tissue field exceeds min (QC F24: parakeratosis
 *   names nucleated corneocytes of the plaque, not the orthokeratotic SC around it).
 * - focusParam: a chip click flies to the anchor family's point at this parameter (QC UX-13: hairs at 0.2 mm along
 *   the shaft, where they leave the skin, not mid-shaft in the air).
 * - midChain: the label is drawn at the arc-length middle of its capsule chain `Fxx.<midChain>` (QC A8: the
 *   arrector pili between bulge and insertion; the published Fxx.apm point sits beside the sebaceous gland).
 */
export const LABEL_DISPLAY = Object.freeze({
  'lipid-lamellae': Object.freeze({ nudgeUm: Object.freeze([14, 0.6]) }),
  corneodesmosome: Object.freeze({ nudgeUm: Object.freeze([-9, 0.6]) }),
  // the same for the other shared cell anchors: on a basal cell the melanin cap sits over the nucleus (3 um up) and the
  // basement membrane under the cell's base (6 um down, half of basalCellUm h 12); on a spinous cell a desmosome sits
  // at the cell border (9 um, half of spinousLowerCellUm w 18); on a granular cell (granularCellUm 25 x 3) lamellar
  // bodies gather under its upper border and the tight-junction seal is at its upper lateral border (12 um aside)
  'melanin-cap': Object.freeze({ nudgeUm: Object.freeze([0, -3]) }),
  'basement-membrane': Object.freeze({ nudgeUm: Object.freeze([0, 6]) }),
  desmosome: Object.freeze({ nudgeUm: Object.freeze([9, 0]) }),
  'lamellar-body': Object.freeze({ nudgeUm: Object.freeze([5, -1]) }),
  'tight-junction': Object.freeze({ nudgeUm: Object.freeze([-12, -1]) }),
  parakeratosis: Object.freeze({ where: Object.freeze({ path: 'sc.parakeratosis', min: 0.1 }) }),
  'hair-terminal': Object.freeze({ focusParam: 0.2 }),
  'hair-vellus': Object.freeze({ focusParam: 0.1 }),
  'arrector-pili': Object.freeze({ midChain: 'apm' }),
})

const BAND_OVERRIDE = /\(\[([\d.]+), ([\d.]+)\]\)/

function makeLabel([id, text, description, anchor, kind, priority, owner, band]) {
  const m = META[id] ?? {}
  const o = BAND_OVERRIDE.exec(owner)
  const [minH, maxH] = o ? [Number(o[1]), Number(o[2])] : BANDS[band]
  const values = (m.values ?? []).filter(([k]) => A[k])
  const src = []
  for (const [k] of values) for (const s of A[k].src ?? []) if (!src.includes(s)) src.push(s)
  for (const s of m.sources ?? []) if (!src.includes(s)) src.push(s)
  const row = { id, text, description, anchor, kind, priority, owner, band, minH, maxH, group: m.group ?? 'about', values, sources: src, numbers: m.numbers ?? {} }
  if (m.requires) row.requires = m.requires
  if (m.slide) row.slide = true
  if (m.alt) row.alt = Object.freeze({ ...m.alt, ...(m.alt.params ? { params: Object.freeze([...m.alt.params]) } : {}) })
  if (m.focusH) row.focus = { target: anchor, ...(kind === 'face' ? { dir: 'face-on' } : {}), H: m.focusH }
  return Object.freeze(row)
}

/** §3.1-§3.3 rows (verbatim columns + metadata), in table order. */
export const LABELS = Object.freeze(ROWS.map(makeLabel))
export const LABEL_BY_ID = Object.freeze(Object.fromEntries(LABELS.map((l) => [l.id, l])))

const CUTS = Object.freeze(['cut-scratch', 'cut-incision', 'cut-laceration', 'cut-care-compare']) // §3.4 "cut-*"
const row = (id, text, description, band, registeredBy) => Object.freeze({ id, text, description, band, registeredBy: Object.freeze(registeredBy) })

/** §3.4 scenario-registered rows (LR-4 shape), keyed by id. "cut-*" = the four cut scenarios; sunburn-cell is also
 * registered by care-sunscreen (WP6-R2, LR-4). */
export const SCENARIO_LABELS = Object.freeze({
  'sunburn-cell': row('sunburn-cell', 'Sunburn cell', 'A keratinocyte that killed itself after UV damaged its DNA.', 'cell', ['care-sun-unprotected', 'care-sunscreen']),
  cpd: row('cpd', 'DNA damage marker', 'Yellow kinks mark UV-fused DNA bases inside nuclei. Marker size is symbolic, not physical.', 'cell', ['care-sun-unprotected', 'care-sunscreen']),
  'sunscreen-film': row('sunscreen-film', 'Sunscreen film', 'A film of UV filters: about as thick as the stratum corneum when wet at the label dose, thinner once dry; pools in furrows.', 'cell', ['care-sunscreen']),
  micelle: row('micelle', 'Surfactant micelle', 'Detergent clusters that lift oil and barrier lipids.', 'cell', ['care-wash']),
  'solar-elastosis': row('solar-elastosis', 'Solar elastosis', 'Tangled, degraded elastic material left by years of UV.', 'meso', ['care-twenty-summers', 'cond-ak-scc']),
  'grenz-zone': row('grenz-zone', 'Grenz zone', 'A thin band of normal collagen spared above the sun damage.', 'meso', ['care-twenty-summers', 'cond-ak-scc']),
  munro: row('munro', 'Munro microabscess', 'Neutrophils trapped in the scale.', 'cell', ['cond-psoriasis']),
  parakeratosis: row('parakeratosis', 'Parakeratosis', 'Dead surface cells that kept their nuclei because they matured too fast.', 'cell', ['cond-psoriasis']),
  spongiosis: row('spongiosis', 'Spongiosis', 'Fluid forcing keratinocytes apart, stretching their desmosomes.', 'cell', ['cond-contact-dermatitis']),
  hyphae: row('hyphae', 'Fungal hyphae', 'Threads of a dermatophyte fungus feeding only on dead keratin.', 'cell', ['cond-tinea']),
  pustule: row('pustule', 'Pustule', 'Neutrophils packed into the follicle opening, pierced by the hair.', 'meso', ['cond-folliculitis']),
  atypia: row('atypia', 'Atypical keratinocytes', 'Mutated cells growing in disorder, starting in the basal layer.', 'cell', ['cond-ak-scc']),
  'keratin-pearl': row('keratin-pearl', 'Keratin pearl', 'Whorl of keratin inside an invasive cancer nest.', 'meso', ['cond-ak-scc']),
  'naevus-nest': row('naevus-nest', 'Naevus nest', 'A tidy cluster of benign mole cells.', 'cell', ['cond-melanoma']),
  pagetoid: row('pagetoid', 'Pagetoid melanoma cells', 'Single melanoma cells climbing toward the surface.', 'cell', ['cond-melanoma']),
  breslow: row('breslow', 'Breslow depth', 'From the top of the granular layer to the deepest tumour cell.', 'meso', ['cond-melanoma']),
  clot: row('clot', 'Fibrin clot', 'Platelets and fibrin threads trapping red cells.', 'cell', CUTS),
  scab: row('scab', 'Scab', 'Dried clot and dead tissue; new skin grows underneath it.', 'meso', CUTS),
  'epithelial-tongue': row('epithelial-tongue', 'Migrating epidermis', 'Keratinocytes crawling across the wound bed.', 'cell', CUTS),
  granulation: row('granulation', 'Granulation tissue', 'New capillaries, fibroblasts and loose collagen filling the gap.', 'meso', ['cut-laceration']),
  myofibroblast: row('myofibroblast', 'Myofibroblast', 'A fibroblast with muscle-like fibres that pulls wound edges together.', 'cell', ['cut-laceration']),
  scar: row('scar', 'Scar', 'Parallel collagen with no hair, glands or papillae.', 'meso', ['cut-incision', 'cut-laceration']),
  suture: row('suture', 'Suture', '4-0 monofilament thread.', 'macro', ['cut-laceration']),
})
