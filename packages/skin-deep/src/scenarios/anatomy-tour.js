// src/scenarios/anatomy-tour.js — WP5. The anatomy tour (SPEC §4.0): 13 stops on a `stops` clock. Inside each stop the
// camera flies during the first 25 % (WP1 poses it as a pure function of sec, so scrubbing backward flies back, §5.10
// rule 4) and then holds. Each stop's keyframe carries the view, the highlighted labels and the caption of the §4.0
// table verbatim; the Glass stops request `overrides: { glass: true }`. Stop 6 sets `hair.apmAmbient = 1` (WP3 loops
// the goosebump pulse on wall-clock animT while the stop holds) and `hair.apm = 1`, so frozen screenshots are
// deterministic. update() is pure (§5.10 rule 1): it reads only sec. No scenario labels (the tour uses §3.1-§3.3).
// Node-importable: no window/document/WebGL at module level (§5.1).

/** Stop views (§4.0 "view" column). Stop 1 gives only the default target: its direction and H come from the
 * stops-clock base view (the default view, H 20; LR-11 widens it on portrait screens). */
const STOPS = [
  { label: 'Block', view: { target: [0, 0, -2.5] }, highlights: ['epidermis', 'dermis', 'hypodermis', 'muscle', 'hair-terminal'],
    caption: 'A 1 cm cube of forearm skin, true to scale. The skin is only the thin top rind.' },
  { label: 'Surface', view: { target: 'surf:0,0', H: 3.2, dir: [-0.3, -0.5, 0.8] }, highlights: ['surface', 'sweat-pore', 'hair-terminal'],
    caption: 'Hairs leave the skin at shallow angles from furrow crossings; sweat pores dot the plateaus.' },
  { label: 'Layers', view: { target: 'face:-y:x=0:d=0.6', H: 1.5, dir: 'face-on' }, highlights: ['epidermis', 'dermis', 'sup-plexus', 'deep-plexus'],
    caption: 'Epidermis 0.075 mm, dermis 1.2 mm, then fat: most of this block is not skin.' },
  { label: 'Growing follicle', view: { target: 'F00.infundibulum', H: 1.0 }, glass: true, highlights: ['follicle-anagen', 'hair-bulb', 'sebaceous-gland', 'arrector-pili', 'bulge'],
    caption: 'Only eight of thirty follicles are growing; the five terminal ones reach the fat border.' },
  { label: 'Resting follicle', view: { target: 'F06.club', H: 0.6 }, glass: true, highlights: ['follicle-telogen', 'club-hair'],
    caption: 'Most forearm follicles are resting, each holding a white club hair near the surface.' },
  { label: 'Goosebumps', view: { target: 'F01.orifice', H: 1.2, dir: 'side view' }, goosebumps: true, highlights: ['arrector-pili', 'palisade'],
    caption: 'Cold or fear: tiny muscles tilt each hair upright and raise a bump around it.' },
  { label: 'Sweat gland', view: { target: 'E000.coil', H: 1.0 }, glass: true, highlights: ['eccrine-coil', 'eccrine-duct', 'acrosyringium'],
    caption: '108 sweat glands coil at the dermis-fat border; their ducts open straight onto the skin.' },
  { label: 'Vessels', view: { target: 'face:-y:x=1:d=0.5', H: 1.5 }, glass: true, highlights: ['sup-plexus', 'deep-plexus', 'vertical-vessels', 'capillary-loop', 'lymphatic', 'nerve-plexus'],
    caption: 'Two flat vessel nets, joined by vertical vessels, feed capillary loops just under the epidermis.' },
  { label: 'Epidermis', view: { target: 'face:-y:x=0.5:d=0.05', H: 0.16 }, highlights: ['basal-cell', 'spinous-cell', 'granular-cell', 'stratum-corneum'],
    caption: 'Cells are born at the base and flatten as they rise for about 40 days.' },
  { label: 'Pigment', view: { target: 'brick:melanocyte', H: 0.05 }, highlights: ['melanocyte', 'melanin-cap', 'langerhans'],
    caption: 'Melanocytes hand melanin to keratinocytes, which cap their nuclei against UV.' },
  { label: 'Barrier', view: { target: 'surf:0.3,0.3', H: 0.06, dir: 'top-down oblique' }, highlights: ['corneocyte', 'lipid-lamellae', 'corneodesmosome'],
    caption: 'Sixteen layers of dead flakes and lipid mortar keep the water in.' },
  { label: 'Dermis cells', view: { target: 'face:-y:x=-1:d=0.3', H: 0.12 }, highlights: ['fibroblast', 'collagen', 'elastic-fibre', 'mast-cell', 'macrophage'],
    caption: 'Fibroblasts spin collagen; mast cells and macrophages wait beside the vessels.' },
  { label: 'Fat and muscle', view: { target: 'face:-y:x=0:d=5', H: 8 }, highlights: ['hypodermis', 'superficial-fascia', 'deep-fascia', 'muscle', 'vein', 'cutaneous-nerve'],
    caption: 'Fat lobules, two fascial sheets, then muscle fibres running along the arm.' },
]

const GOOSEBUMP_STOP = STOPS.findIndex((s) => s.goosebumps) // 5 (stop 6)
/** Face / surface stops whose cells the magnifier-free tour shows in the main view: their bricks are pinned so the
 * cell stops (9, 11, 12) have live cells when the camera arrives (§5.6 pinRegion). Approximate centres suffice. */
const PIN_REFS = ['face:-y:x=0.5:d=0.05', 'surf:0.3,0.3', 'face:-y:x=-1:d=0.3']

let pins = []

export default {
  id: 'anatomy-tour',
  mode: 'anatomy',
  title: 'Anatomy tour',
  subtitle: 'A 1 cm cube of forearm skin, true to scale',
  priority: 'P0',
  clock: { kind: 'stops', count: STOPS.length },
  playSeconds: 8 * STOPS.length, // 8 s per stop: the camera flies for 2 s, then the caption holds for 6 s
  variants: [],
  keyframes: STOPS.map((s, k) => ({
    sec: k,
    label: s.label,
    caption: s.caption,
    view: s.view,
    highlights: s.highlights,
    ...(s.glass ? { overrides: { glass: true } } : {}),
  })),
  sources: ['sandby2003', 'taylor2013', 'otberg2004', 'jonsson2017', 'seago1985', 'braverman2000', 'montagna1974'],
  caveats: [
    'Hair-stream direction varies between people.',
    'Touch dome and Ruffini densities are poorly known.',
    'This block is from a lean adult man with lightly tanned fair skin; real skin varies with person and body site.',
  ],

  enter(ctx) {
    pins = []
    if (!ctx?.micro?.pinRegion) return
    for (const ref of PIN_REFS) {
      let c = null
      try {
        c = ctx.anchors?.get?.(ref) ?? null
      } catch {
        c = null
      }
      if (c) pins.push(ctx.micro.pinRegion({ center: c, radius: 0.08, id: 'anatomy-tour' }))
    }
  },

  /** PURE: stop 6 holds the goosebump state (§4.0); everything else is the baseline. */
  update(state, sec) {
    const stop = Math.min(Math.floor(sec), STOPS.length - 1)
    if (stop === GOOSEBUMP_STOP) {
      const hair = state.zones[0].fields.hair
      hair.apmAmbient = 1
      hair.apm = 1
    }
  },

  exit() {
    for (const un of pins) un()
    pins = []
  },
}

/** The §4.0 stop table as data (tools/check-wp5.mjs compares it with the SPEC). */
export const TOUR_STOPS = STOPS
