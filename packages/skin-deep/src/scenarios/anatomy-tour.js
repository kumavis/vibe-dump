// src/scenarios/anatomy-tour.js — WP5. The anatomy tour (SPEC §4.0): 13 stops on a `stops` clock. Inside each stop the
// camera flies during the first 25 % (WP1 poses it as a pure function of sec, so scrubbing backward flies back, §5.10
// rule 4) and then holds. Each stop's keyframe carries the view, the highlighted labels and the caption of the §4.0
// table verbatim; the Glass stops request `overrides: { glass: true }`. Stop 6 sets `hair.apmAmbient = 1` (WP3 loops
// the goosebump pulse on wall-clock animT while the stop holds) and `hair.apm = 1`, so frozen screenshots are
// deterministic. update() is pure (§5.10 rule 1): it reads only sec. No scenario labels (the tour uses §3.1-§3.3).
// Node-importable: no window/document/WebGL at module level (§5.1).

import { getLayout } from '../core/layout.js'
import { follicleModel } from '../anatomy/pilo/follicle.js'

/** Side-on to the follicles' lay plane (layDir ~ (0.93, 0.36)), from the radial (-y) side, a little above. */
const SIDE_ON = [0.34, -0.92, 0.2]
/** Face-on to a y-microtome cut (camera in the removed half), a little above. */
const CUT_ON = [0.12, -0.96, 0.25]
/** Face-on to an x-microtome cut (camera in the removed half, -x), a little above (FF, stop 12). */
const CUT_ON_X = [-0.96, 0.12, 0.25]
/** Stop 10 (FF): the radial face where it slices a basal melanocyte through its middle. */
const PIGMENT_TARGET = 'face:-y:x=1.347:d=0.04'
/** Stop 12 (FF): x-microtome plane and target (world mm, baseline relief; the tour changes no state). */
const DERMIS_TARGET = [0.0217, 3.5595, -0.278]

/**
 * Stop 5's section (FF): the microtome is axis-aligned (x or y) and every follicle slants along its lay direction, so no
 * plane holds a whole axis; the resting follicle cut most nearly along its axis is the terminal telogen one whose
 * axis has the smallest y component, kept at least 0.5 mm inside the side faces (seeded layout: F15, |a_y| 0.18).
 * The y plane crosses its axis 20 um below the club centre: the club is cut 4 um from its centre (which stays on the
 * kept side y >= pos, so the labels find it), with the last ~0.1 mm of its unpigmented shaft above it, giving the
 * club silhouette; the secondary germ (10 um off) and the papilla ball (22 um off, radius 35 um) are cut too, and the
 * ~0.08 mm sac along ~0.9 mm of axis, so the whole short follicle reads in near-longitudinal section. Framed from
 * the surface to the papilla.
 */
function restingSection() {
  let best = null
  for (const f of getLayout().follicles) {
    if (f.role !== 'telogenT') continue
    const m = follicleModel(f)
    const inside = [m.o, m.axis(m.tEnd)].every((p) => Math.abs(p[0]) < 4.5 && Math.abs(p[1]) < 4.5)
    if (inside && (!best || Math.abs(m.a[1]) < Math.abs(best.a[1]))) best = m
  }
  const m = best
  const c = m.axis(m.tClub + 0.02)
  const pos = Math.min(Math.floor(c[1] * 1e4) / 1e4, m.axis(m.tClub)[1] - 1e-5) // never past the club centre
  const pap = m.axis(m.tPap)
  const xMid = (m.o[0] + pap[0]) / 2
  const zMid = (m.o[2] + pap[2] - m.dpR) / 2
  return { id: m.id, pos, target: [Math.round(xMid * 1e3) / 1e3, pos, Math.round(zMid * 1e3) / 1e3] }
}
const RESTING = restingSection()

/** Stop views (§4.0 "view" column, amended by the scenario QC: SPEC-ERRATA '## QC'). Stop 1 gives only the default target: its direction and H come from the
 * stops-clock base view (the default view, H 20; LR-11 widens it on portrait screens). */
const STOPS = [
  { label: 'Block', view: { target: [0, 0, -2.5] }, highlights: ['epidermis', 'dermis', 'hypodermis', 'muscle', 'hair-terminal'],
    caption: 'A 1 cm cube of forearm skin, true to scale. The skin is only the thin top rind.' },
  { label: 'Surface', view: { target: 'surf:0,0', H: 3.2, dir: [-0.3, -0.5, 0.8] }, highlights: ['surface', 'sweat-pore', 'hair-terminal'],
    caption: 'Hairs leave the skin at shallow angles from furrow crossings; sweat pores dot the plateaus.' },
  // centred on d 0.75 at H 1.8 so the epidermis, the whole dermis and 0.2 mm of fat with the deep plexus stand above
  // the timeline bar (QC A12)
  { label: 'Layers', view: { target: 'face:-y:x=0:d=0.75', H: 1.8, dir: 'face-on' }, highlights: ['epidermis', 'dermis', 'sup-plexus', 'deep-plexus'],
    caption: 'Epidermis 0.075 mm, dermis 1.2 mm, then fat: most of this block is not skin.' },
  // F03 lies wholly inside the block; Glass, seen side-on (perpendicular to its lay plane, from the radial side) so the
  // whole 2.3 mm slant from orifice to the bulb in the fat reads in profile, camera outside the block (QC A3, UX-10).
  // F00 from the default direction was end-on and clipped by the -y face.
  { label: 'Growing follicle', view: { target: 'F03.mid', H: 2.4, dir: SIDE_ON }, glass: true, highlights: ['follicle-anagen', 'hair-bulb', 'sebaceous-gland', 'arrector-pili', 'bulge'],
    caption: 'Only eight of thirty follicles are growing; the five terminal ones reach the fat border.' },
  // a section, not Glass (QC A3, UX-10; FF): the microtome cuts the resting follicle RESTING.id (F15) along its axis
  // just below the club (restingSection above), seen face-on from the removed side and framed from the surface to the
  // papilla, so the white club, the germ and the papilla ball read in the short sac against the dermis. F08's club
  // centre lay 3 um on the removed side of the old y = -2.18 cut, so its labels fell back to a hidden instance.
  { label: 'Resting follicle', view: { target: RESTING.target, H: 0.7, dir: CUT_ON }, microtome: { axis: 'y', pos: RESTING.pos }, highlights: ['follicle-telogen', 'club-hair'],
    caption: 'Most forearm follicles are resting, each holding a white club hair near the surface.' },
  // the microtome cuts through F01's arrector pili (y = 0.5: between its bulge, 0.45, and the muscle's middle, 0.55) and the camera looks at the cut from the
  // removed side, so the muscle and the tilted hair are seen in profile, not from above under opaque skin (QC A3).
  // FF: the strand leaves the lay plane (20 deg flank turn) and rises 0.1 mm in y, so any y plane holds only ~0.15 mm
  // of it: this one shows its bulge origin on the obtuse side, not its papillary-dermis end (needs an oblique cut)
  { label: 'Goosebumps', view: { target: 'F01.bulge', H: 1.2, dir: CUT_ON }, microtome: { axis: 'y', pos: 0.5 }, goosebumps: true, highlights: ['arrector-pili', 'palisade'],
    caption: 'Cold or fear: tiny muscles tilt each hair upright and raise a bump around it.' },
  { label: 'Sweat gland', view: { target: 'E000.coil', H: 1.0 }, glass: true, highlights: ['eccrine-coil', 'eccrine-duct', 'acrosyringium'],
    caption: '108 sweat glands coil at the dermis-fat border; their ducts open straight onto the skin.' },
  { label: 'Vessels', view: { target: 'face:-y:x=1:d=0.5', H: 1.5 }, glass: true, highlights: ['sup-plexus', 'deep-plexus', 'vertical-vessels', 'capillary-loop', 'lymphatic', 'nerve-plexus'],
    caption: 'Two flat vessel nets, joined by vertical vessels, feed capillary loops just under the epidermis.' },
  { label: 'Epidermis', view: { target: 'face:-y:x=0.5:d=0.05', H: 0.16 }, highlights: ['basal-cell', 'spinous-cell', 'granular-cell', 'stratum-corneum'],
    caption: 'Cells are born at the base and flatten as they rise for about 40 days.' },
  // (QC FF) face-on to the radial face where it cuts a basal melanocyte through its middle (seeded layout: the site at
  // x 1.3470, 0.9 um behind the face; its own Voronoi cell holds the cut, 4.4 um from any neighbour), so the pale clear
  // cell with its dendrite sits among the basal keratinocytes with their melanin caps and a Langerhans cell above it.
  // 'brick:melanocyte' picked whichever melanocyte was nearest the PREVIOUS view's target (not deterministic per stop)
  { label: 'Pigment', view: { target: PIGMENT_TARGET, H: 0.05, dir: CUT_ON }, highlights: ['melanocyte', 'melanin-cap', 'langerhans'],
    caption: 'Melanocytes hand melanin to keratinocytes, which cap their nuclei against UV.' },
  // the sixteen layers are seen in section on the radial face, face-on (QC UX-10); from above they are one plate
  { label: 'Barrier', view: { target: 'face:-y:x=0.3:d=0.009', H: 0.05, dir: 'face-on' }, highlights: ['corneocyte', 'lipid-lamellae', 'corneodesmosome'],
    caption: 'Sixteen layers of dead flakes and lipid mortar keep the water in.' },
  // (QC UX-10; FF) a microtome section across the arm (x plane, so the transverse-running reticular bundles are cut
  // along and obliquely, some across) through the upper reticular dermis, 0.28 mm deep, chosen on the seeded lattices
  // so one field holds a macrophage cut through its nucleus, a mast cell beside an arteriole, a fibroblast cut along
  // its spindle and nucleus, collagen bundles and an elastic fibre (search: x macrophage nucleus plane, |mast - plane|
  // < 2 um, |fibroblast - plane| < 1.1 um, no WP2 structure on them). The block's side faces cannot show this: the
  // 69 um macrophage lattice never puts a cell centre within 8 um of x or y = +/-5, so no macrophage is cut there
  { label: 'Dermis cells', view: { target: DERMIS_TARGET, H: 0.12, dir: CUT_ON_X }, microtome: { axis: 'x', pos: DERMIS_TARGET[0] }, highlights: ['fibroblast', 'collagen', 'elastic-fibre', 'mast-cell', 'macrophage'],
    caption: 'Fibroblasts spin collagen; mast cells and macrophages wait beside the vessels.' },
  { label: 'Fat and muscle', view: { target: 'face:-y:x=0:d=5', H: 8 }, highlights: ['hypodermis', 'superficial-fascia', 'deep-fascia', 'muscle', 'vein', 'cutaneous-nerve'],
    caption: 'Fat lobules, two fascial sheets, then muscle fibres running along the arm.' },
]

const GOOSEBUMP_STOP = STOPS.findIndex((s) => s.goosebumps) // 5 (stop 6)
/** Face / surface stops whose cells the magnifier-free tour shows in the main view: their bricks are pinned so the
 * cell stops (9-12) have live cells when the camera arrives (§5.6 pinRegion). Approximate centres suffice. */
const PIN_REFS = ['face:-y:x=0.5:d=0.05', PIGMENT_TARGET, 'face:-y:x=0.3:d=0.009', DERMIS_TARGET]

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
    ...(s.microtome ? { overrides: { microtome: s.microtome } } : {}),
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
        c = Array.isArray(ref) ? ref : ctx.anchors?.get?.(ref) ?? null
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
/** Stop 5's resting follicle and its section (tools / tests). */
export const TOUR_RESTING = RESTING
