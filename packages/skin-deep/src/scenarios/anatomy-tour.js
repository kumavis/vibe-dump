// src/scenarios/anatomy-tour.js — WP5. The anatomy tour (SPEC §4.0): 13 stops on a `stops` clock. Inside each stop the
// camera flies during the first 25 % (WP1 poses it as a pure function of sec, so scrubbing backward flies back, §5.10
// rule 4) and holds. Stops with exitH pull back in the last quarter before closing a cut. Each stop's keyframe carries the view, the highlighted labels and the caption of the §4.0
// table verbatim; the Glass stops request `overrides: { glass: true }`. Stop 6 plays the goosebump pulse as
// `hair.apm` = f(sec) within the stop (LM: relaxed at its start, erect from mid-stop, so frozen screenshots are
// deterministic). update() is pure (§5.10 rule 1): it reads only sec. No scenario labels (the tour uses §3.1-§3.3).
// Node-importable: no window/document/WebGL at module level (§5.1).

import { getLayout } from '../core/layout.js'
import { follicleModel, v3 } from '../anatomy/pilo/follicle.js'
import { sebaceousModel } from '../anatomy/pilo/sebaceous.js'
import { apmModel } from '../anatomy/pilo/arrector.js'
import { pulse } from '../core/timeline-math.js'
import { val } from '../data/anatomy.js'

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

/**
 * Stop 6's view (LM): the arrector pili, the follicle axis and the bulge lie in one plane (the strand turns
 * APM_SIDE_DEG off the vertical lay plane, so the plane is tilted about the axis; PCA residual ~5 um), but no
 * axis-aligned microtome plane holds more than ~1/3 of the 0.6 mm strand (FF-H2), and the section faces draw the
 * follicle capsules at rest, so a section can show neither the whole course nor the movement. The stop therefore
 * shows the 3D unit through Glass, side-on to that plane: from the seeded layout, the terminal follicle (>= 0.5 mm
 * inside the side faces, not stop 5's) whose gland lies on the far side of the plane (so the strand passes in front
 * of it, the gland reading in the angle between muscle and follicle) and whose plane is closest to a y plane. The
 * microtome removes the tissue up to 10 um in front of the strand, so the vessels and loops of the near half do not
 * stand in front of it; the camera is level, so the epidermis and the superficial plexus are seen edge-on as bands.
 * Seeded layout: F16.
 */
function goosebumpView() {
  let best = null
  for (const f of getLayout().follicles) {
    if (!f.terminal || f.id === RESTING.id) continue
    const m = follicleModel(f)
    if (![m.o, m.axis(m.tBulge)].every((p) => Math.abs(p[0]) < 4.5 && Math.abs(p[1]) < 4.5)) continue
    const g = sebaceousModel(m)
    const a = apmModel(m, g)
    let n = v3.norm(v3.cross(m.a, v3.sub(a.end, a.start)))
    if (n[1] > 0) n = v3.scale(n, -1) // toward the removed (-y) side, where the camera is
    const c = v3.scale(v3.add(v3.add(m.o, a.start), a.end), 1 / 3)
    if (v3.dot(v3.sub(g.centre, c), n) > 0) continue // gland on the camera side: it would hide the strand
    if (!best || Math.abs(n[1]) > Math.abs(best.n[1])) best = { m, a, n }
  }
  const { m, a, n } = best
  // the strand's nearest point along -y, less 10 um (the follicle's near wall below the bulge is cut open, which Glass shows)
  const pos = Math.floor((Math.min(...a.pts.map((p, i) => p[1] - a.radii[i])) - 0.01) * 1e3) / 1e3
  const h = Math.hypot(n[0], n[1])
  // side-on and level: the horizontal sheets (epidermis, superficial plexus) are seen edge-on as bands
  const dir = v3.norm([n[0] / h, n[1] / h, 0.03]).map((v) => Math.round(v * 1e3) / 1e3)
  // centred over the strand's middle (the whole unit, 0.6 mm, fits the 0.9 mm field), which also makes this follicle's
  // muscle the instance nearest the screen centre, the one the 'arrector-pili' label picks (ui/labels.js bestAlt)
  // (70 um higher, so the orifice and the skin still show when the papule has lifted them 0.15 mm)
  const target = v3.add(a.pts[Math.floor(a.pts.length / 2)], [0, 0, 0.07]).map((v) => Math.round(v * 1e3) / 1e3)
  return { id: m.id, pos, dir, target }
}
const GOOSEBUMP = goosebumpView()
/** §2.3 goosebumpTimingSec; one stop holds 12 s of play (playSeconds), the camera flies over its first 25 % */
const GB_TIMING = val('goosebumpTimingSec')
const SEC_PER_STOP = 12

/**
 * hair.apm during stop 6 (LM), a pure function of sec: relaxed while the camera flies in, then the §4.0 pulse starts
 * 0.5 s into the hold (rise 1.5 s, hold 3 s, then four seconds of the 7 s fall before the next stop). Mid-stop
 * (the frozen screenshot time) lies on the plateau: apm 1. It drives the follicle rotation, the strand's shortening and
 * the papule together (WP3 and core read the same field). hair.apmAmbient (a wall-clock loop) is no longer used: it
 * moved only WP3's meshes, not core's papule, and with apm held at 1 the loop never showed (theta = max(apm, loop)).
 */
function goosebumpApm(sec) {
  const hold = (sec - Math.floor(sec) - 0.25) * SEC_PER_STOP
  return Math.round(pulse(hold, 0.5, GB_TIMING.rise, GB_TIMING.hold, GB_TIMING.fall) * 1e6) / 1e6
}

/** Stop views (§4.0 "view" column, amended by the scenario QC: SPEC-ERRATA '## QC'). Stop 1 gives only the default target: its direction and H come from the
 * stops-clock base view (the default view, H 20; LR-11 widens it on portrait screens). */
const STOPS = [
  { label: 'Block', view: { target: [0, 0, -2.5] }, highlights: ['epidermis', 'dermis', 'hypodermis', 'muscle', 'hair-terminal'],
    caption: 'A 1 cm cube of forearm skin, true to scale. The skin is only the thin top rind.' },
  // QC: from across the hair stream the emerging shafts stay clear of the pores.
  { label: 'Surface', view: { target: 'surf:0.15,0', H: 2.85, dir: [0.37, -0.68, 0.75] }, highlights: ['surface', 'sweat-pore', 'hair-terminal'],
    caption: 'Hairs leave the skin at shallow angles from furrow crossings; sweat pores dot the plateaus.' },
  // centred on d 0.75 at H 1.8 so the epidermis, the whole dermis and 0.2 mm of fat with the deep plexus stand above
  // the timeline bar (QC A12)
  { label: 'Layers', view: { target: 'face:-y:x=0:d=0.75', H: 1.8, dir: 'face-on' }, highlights: ['epidermis', 'dermis', 'sup-plexus', 'deep-plexus'],
    caption: 'Epidermis 0.075 mm, dermis 1.2 mm, then fat: most of this block is not skin.' },
  // F03 lies wholly inside the block; Glass, seen side-on (perpendicular to its lay plane, from the radial side) so the
  // whole 2.3 mm slant from orifice to the bulb in the fat reads in profile, camera outside the block (QC A3, UX-10).
  // The near cut removes F00's gland and upper shaft while retaining F03's bulb.
  // Otherwise some of the highlighted anchors belong to the foreground follicle.
  { label: 'Growing follicle', view: { target: 'F03.mid', H: 2.55, minWidth: 2.35, dir: SIDE_ON }, glass: true, microtome: { axis: 'y', pos: -4.59 }, highlights: ['follicle-anagen', 'hair-bulb', 'sebaceous-gland', 'arrector-pili', 'bulge'],
    caption: 'Only eight of thirty follicles are growing; the five terminal ones reach the fat border.' },
  // a section, not Glass (QC A3, UX-10; FF): the microtome cuts the resting follicle RESTING.id (F15) along its axis
  // just below the club (restingSection above), seen face-on from the removed side and framed from the surface to the
  // papilla, so the white club, the germ and the papilla ball read in the short sac against the dermis. F08's club
  // centre lay 3 um on the removed side of the old y = -2.18 cut, so its labels fell back to a hidden instance.
  // LM: + the 'Follicle dermal papilla' pin on the ball under the germ (§3 has no secondary-germ label)
  { label: 'Resting follicle', view: { target: RESTING.target, H: 0.7, dir: CUT_ON }, microtome: { axis: 'y', pos: RESTING.pos }, highlights: ['follicle-telogen', 'club-hair', 'hair-papilla'],
    caption: 'Most forearm follicles are resting, each holding a white club hair near the surface.' },
  // (QC A3; LM) the whole arrector pili, from the bulge to the papillary dermis, with the gland in its angle: Glass,
  // side-on to the plane of strand and follicle axis, the near half removed by the microtome just in front of the unit
  // (goosebumpView above; seeded layout F16). A y section held only ~1/3 of the strand and drew it at rest (FF-H2).
  // The muscle shortens, the hair rises and the papule lifts while the stop plays (hair.apm, update below).
  { label: 'Goosebumps', view: { target: GOOSEBUMP.target, H: 0.9, minWidth: 0.68, exitH: 4.5, dir: GOOSEBUMP.dir }, glass: true, microtome: { axis: 'y', pos: GOOSEBUMP.pos }, goosebumps: true, highlights: ['arrector-pili', 'palisade'],
    caption: 'Cold or fear: tiny muscles tilt each hair upright and raise a bump around it.' },
  // QC: follow the surface opening down to the coil in side profile.
  { label: 'Sweat gland', view: { target: [0.9, -4.95, -0.79], H: 2.15, minWidth: 1.52, dir: [0.16, -1, 0.08] }, glass: true, highlights: ['eccrine-coil', 'eccrine-duct', 'acrosyringium'],
    caption: '108 sweat glands coil at the dermis-fat border; their ducts open straight onto the skin.' },
  // QC: frame the deep plexus and superficial loops together.
  { label: 'Vessels', view: { target: 'face:-y:x=-1.5:d=0.75', H: 2.35, minWidth: 1.72, dir: [-0.38, -1, 0.24] }, glass: true, highlights: ['sup-plexus', 'deep-plexus', 'vertical-vessels', 'capillary-loop', 'lymphatic', 'nerve-plexus'],
    caption: 'Two flat vessel nets, joined by vertical vessels, feed capillary loops just under the epidermis.' },
  // QC: read all four bands without foreshortening the upper rows.
  { label: 'Epidermis', view: { target: 'face:-y:x=0.5:d=0.05', H: 0.16, dir: CUT_ON }, highlights: ['basal-cell', 'spinous-cell', 'granular-cell', 'stratum-corneum'],
    caption: 'Cells are born at the base and flatten as they rise for about 40 days.' },
  // (QC FF) face-on to the radial face where it cuts a basal melanocyte through its middle (seeded layout: the site at
  // x 1.3470, 0.9 um behind the face; its own Voronoi cell holds the cut, 4.4 um from any neighbour), so the pale clear
  // cell with its dendrite sits among the basal keratinocytes with their melanin caps and a Langerhans cell above it.
  // 'brick:melanocyte' picked whichever melanocyte was nearest the PREVIOUS view's target (not deterministic per stop)
  // (LM) unchanged view: the face now draws the melanocyte as a rounded clear cell on the basement membrane with a
  // round nucleus, sparse granules and thin pigmented dendrites up the seams, and the Langerhans cell (site 2.6 um
  // behind the face, spinous row 0) as one lobulated body with an indented nucleus and pale processes (micro/lattice.js
  // rowCellAt, glsl/pathology.glsl.js); the old split of that cell was a second Langerhans cell of row 2 where the
  // local spinous row count changes from 2 to 3 (lcBelow now hides the upper one of a stacked pair)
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
  { label: 'Dermis cells', view: { target: DERMIS_TARGET, H: 0.12, exitH: 6.4, dir: CUT_ON_X }, microtome: { axis: 'x', pos: DERMIS_TARGET[0] }, highlights: ['fibroblast', 'collagen', 'elastic-fibre', 'mast-cell', 'macrophage'],
    caption: 'Fibroblasts spin collagen; mast cells and macrophages wait beside the vessels.' },
  // QC: the radial face shows the muscle along its fibres, the adjacent
  // face shows the fascicles in section. Keep the vein in the frame.
  { label: 'Fat and muscle', view: { target: [-3.8, -4.2, -4.8], H: 9.6, dir: [-0.81, -1, 0.16] }, highlights: ['hypodermis', 'superficial-fascia', 'deep-fascia', 'muscle', 'vein', 'cutaneous-nerve'],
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
  playSeconds: SEC_PER_STOP * STOPS.length, // 3 s arrival, 6–9 s hold, optional 3 s withdrawal
  variants: [],
  keyframes: STOPS.map((s, k) => ({
    sec: k,
    label: s.label,
    caption: s.caption,
    view: s.view,
    highlights: s.highlights,
    ...(s.glass || s.microtome ? { overrides: { ...(s.glass ? { glass: true } : {}), ...(s.microtome ? { microtome: s.microtome } : {}) } } : {}),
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

  /** PURE: stop 6 plays the goosebump pulse on the stop's own clock (§4.0); everything else is the baseline. */
  update(state, sec) {
    const stop = Math.min(Math.floor(sec), STOPS.length - 1)
    if (stop === GOOSEBUMP_STOP) state.zones[0].fields.hair.apm = goosebumpApm(sec)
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
/** Stop 6's follicle, microtome position, view and hair.apm(sec) (tools / tests). */
export const TOUR_GOOSEBUMP = Object.freeze({ ...GOOSEBUMP, apmAt: goosebumpApm })
