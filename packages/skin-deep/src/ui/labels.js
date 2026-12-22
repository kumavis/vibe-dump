// src/ui/labels.js — WP5. The label registry installed as ctx.labels (§5.9) and its projected HTML overlay: one
// `#labels` div of chip buttons + anchor dots and one `#leaders` svg (render-tech §6.1). Anchors resolve through
// ctx.anchors; positions are projected with the viewport's camera and written with translate3d. Visibility per
// label = zoom band (§3, faded over the outer 25 % of the range in log H) x occlusion kind (face / surface /
// interior / free / cell) x the microtome half-space. Declutter is greedy by priority (highlighted first, then
// priority, then stable order with new chips ranked by distance to centre); never more than the chip cap (12; 6 at tier 0 or below 900 px
// width). While the camera is where the scenario put it, the lesson's labels take the chips and context labels get at
// most 3 (none while two highlighted chips show: the default view shows exactly the tour stop-1 highlights); once the
// user moves the camera every label in band competes. Labels without a chip keep a bare anchor dot (tap / hover ->
// tooltip and info card) only for highlights and up to 5 context dots when exploring the main view (QC UX-8).
// Interior structures are drawn on a cut face only at their own section (QC A8).
//
// The pure helpers (bandOpacity, chipCap, declutter, labelForPick) have no DOM access and are Node-checked.

import { Vector3 } from 'three'
import { EVENTS, CELL_NAMES, KIND_NAMES, LAYER_NAMES, WOUND_FILL } from '../core/contract.js'
import { parseFace } from '../core/anchors.js'
import { layerStack, layerAt, remapDepth } from '../core/layers.js'
import { sampleTissue } from '../core/zones.js'
import { DERIVED } from '../data/anatomy.js'
import { loopApex, loopFrame } from '../anatomy/vessels.js'
import { mapToLive } from '../anatomy/tube.js'
import { BANDS, DEFAULT_PRIORITY, SCENARIO_LABELS, LABEL_DISPLAY } from '../data/labels.js'
import { h, byId, clamp } from './dom.js'
import { visibleRect, offsetIntoView, surfaceNormalAt } from './viewrect.js'

// ---------------------------------------------------------------------------------------------
// Pure helpers

/** Chip cap (§5.9): 12; 6 at tier 0 or below 900 px width. */
export function chipCap({ tier = 1, width = 1280 } = {}) {
  return tier === 0 || width < 900 ? 6 : 12
}

/** Opacity of a label at visible height H in [minH, maxH]: 1 inside, fading to 0 over the outer 25 % of the range at
 * each end, measured in log H (the range spans decades). 0 outside. */
export function bandOpacity(H, minH, maxH) {
  if (!(H >= minH && H <= maxH)) return 0
  const a = Math.log(minH)
  const b = Math.log(maxH)
  const l = Math.log(H)
  const f = 0.25 * (b - a)
  if (!(f > 0)) return 1
  return clamp(Math.min((l - a) / f, (b - l) / f), 0, 1)
}

const SLOT_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315].map((d) => (d * Math.PI) / 180)
const RINGS = [1, 2, 3.4]

function overlaps(a, b, pad) {
  return a.x < b.x + b.w + pad && a.x + a.w + pad > b.x && a.y < b.y + b.h + pad && a.y + a.h + pad > b.y
}
/** Does the segment (x0, y0) - (x1, y1) cross the rectangle r (Liang-Barsky)? A leader runs from its dot to the
 * nearest point of its chip; LM: neither may it pass under another chip, nor a chip sit on another leader. */
function segHitsRect(x0, y0, x1, y1, r) {
  let t0 = 0
  let t1 = 1
  const dx = x1 - x0
  const dy = y1 - y0
  for (const [pp, q] of [[-dx, x0 - r.x], [dx, r.x + r.w - x0], [-dy, y0 - r.y], [dy, r.y + r.h - y0]]) {
    if (pp === 0) {
      if (q < 0) return false
      continue
    }
    const t = q / pp
    if (pp < 0) t0 = Math.max(t0, t)
    else t1 = Math.min(t1, t)
    if (t0 > t1) return false
  }
  return true
}
// Centre line of the stadium-shaped pill, matching the SVG endpoint
// calculation below. Its extension inside the chip cannot meet any other
// leader because chips already exclude those segments.
function leaderOf(k, rect) {
  const r = Math.min(rect.w / 2, rect.h / 2 - (k.inset ?? 0))
  return [k.ax, k.ay, clamp(k.ax, rect.x + r, rect.x + rect.w - r), rect.y + rect.h / 2]
}

// Two segments properly cross if each straddles the line of the other.
function straddles([x, y, a, b], [u, v, c, d]) {
  return ((a - x) * (v - y) - (b - y) * (u - x)) * ((a - x) * (d - y) - (b - y) * (c - x)) < 0
}

/**
 * declutter(cands, { cap, bounds, obstacles, centre, gap, pad }) -> [{ id, placed, x, y, w, h, ax, ay }]
 * cands: [{ id, ax, ay, w, h, priority, highlighted, chip (may take a chip), dist? }]. Greedy: sort, then try 8
 * compass slots on 3 rings, preferring the side away from `centre`; a chip must lie inside `bounds`, off every
 * obstacle and off every chip already placed (pad px apart). At most `cap` chips; the rest are dots (placed false).
 * Optional previous = last placed rect with ax, ay and rank. Deterministic for equal inputs.
 */
export function declutter(cands, { cap = 12, ctxCap = Infinity, bounds, obstacles = [], centre = null, gap = 22, pad = 4 } = {}) {
  const c = centre ?? { x: (bounds.x0 + bounds.x1) / 2, y: (bounds.y0 + bounds.y1) / 2 }
  // Keep a previously labelled structure ahead of ties. Distance to the
  // centre still determines the initial order and fills any vacated slots.
  const order = cands
    .map((k) => ({ k, d: Math.hypot(k.ax - c.x, k.ay - c.y) }))
    .sort((p, q) => Number(!!q.k.highlighted) - Number(!!p.k.highlighted) || q.k.priority - p.k.priority ||
      (p.k.previous?.rank ?? Number.MAX_SAFE_INTEGER) - (q.k.previous?.rank ?? Number.MAX_SAFE_INTEGER) || p.d - q.d || (p.k.id < q.k.id ? -1 : 1))
  const placed = []
  const out = []
  let nCtx = 0
  for (const { k } of order) {
    let slot = null
    if (k.chip && placed.length < cap && (!k.context || nCtx < ctxCap)) {
      const radius = k.gap ?? gap
      const previous = k.previous
      // A chip follows its pin exactly, without a CSS transition lagging
      // behind the projection. Near an obstacle slide along its edge.
      const targetX = previous && k.ax + previous.x - previous.ax
      const targetY = previous && k.ay + previous.y - previous.ay
      let cost = Infinity
      function consider(x, y) {
        if (x < bounds.x0 || y < bounds.y0 || x + k.w > bounds.x1 || y + k.h > bounds.y1) return
        const rect = { x, y, w: k.w, h: k.h }
        if (placed.some((p) => overlaps(rect, p, pad))) return
        if (obstacles.some((o) => o.id !== k.id && overlaps(rect, o, 1))) return
        const own = leaderOf(k, rect)
        const len = Math.hypot(k.ax - clamp(k.ax, x, x + k.w), k.ay - clamp(k.ay, y, y + k.h))
        if (len < 0.8 * radius || len > radius * 3.5) return
        if (placed.some((p) => segHitsRect(...own, p) || segHitsRect(...p.leader, rect) ||
          (straddles(own, p.leader) && straddles(p.leader, own)))) return
        const score = previous ? Math.hypot(x - targetX, y - targetY) : 0
        if (score >= cost) return
        cost = score
        rect.leader = own
        slot = rect
      }
      if (previous) {
        const x = clamp(targetX, bounds.x0, bounds.x1 - k.w)
        const y = clamp(targetY, bounds.y0, bounds.y1 - k.h)
        consider(x, y)
        if (!slot) {
          const desired = { x, y, w: k.w, h: k.h }
          for (const o of [...placed, ...obstacles]) {
            if (o.id === k.id || !overlaps(desired, o, pad)) continue
            consider(o.x - k.w - pad, y)
            consider(o.x + o.w + pad, y)
            consider(x, o.y - k.h - pad)
            consider(x, o.y + o.h + pad)
          }
        }
      }
      if (!slot || cost > 12) {
        const pref = Math.atan2(k.ay - c.y, k.ax - c.x)
        const angles = SLOT_ANGLES.slice().sort((a, b) => angDist(a, pref) - angDist(b, pref) || a - b)
        outer: for (const ring of RINGS) {
          for (const ang of angles) {
            const cx = Math.cos(ang)
            const sy = Math.sin(ang)
            const px = k.ax + radius * ring * cx
            const py = k.ay + radius * ring * sy
            consider(cx > 0.3 ? px : cx < -0.3 ? px - k.w : px - k.w / 2,
              sy > 0.3 ? py : sy < -0.3 ? py - k.h : py - k.h / 2)
            if (cost === 0) break outer
          }
        }
      }
    }
    if (slot) {
      placed.push(slot)
      if (k.context) nCtx++
    }
    out.push({ id: k.id, placed: !!slot, x: slot?.x ?? 0, y: slot?.y ?? 0, w: k.w, h: k.h, ax: k.ax, ay: k.ay })
  }
  return out
}
function angDist(a, b) {
  const d = Math.abs(a - b) % (2 * Math.PI)
  return d > Math.PI ? 2 * Math.PI - d : d
}

// pick -> label (a tap on a structure opens its info card, §5.19)
const KIND_LABEL = {
  HAIR_SHAFT: 'hair', FOLLICLE: 'follicle', ISTHMUS: 'follicle', INFUNDIBULUM: 'infundibulum', BULGE: 'bulge',
  BULB: 'hair-bulb', HAIR_PAPILLA: 'hair-papilla', CLUB: 'club-hair', CATAGEN_CORD: 'follicle-catagen',
  SEBACEOUS: 'sebaceous-gland', SEBACEOUS_DUCT: 'sebaceous-gland', APM: 'arrector-pili', PALISADE: 'palisade',
  ECCRINE_COIL: 'eccrine-coil', ECCRINE_DUCT: 'eccrine-duct', ACROSYRINGIUM: 'acrosyringium',
  ARTERIOLE: 'plexus', VENULE: 'plexus', CAPILLARY: 'capillary-loop', BASKET: 'capillary-loop',
  VERTICAL_ARTERIOLE: 'vertical-vessels', VERTICAL_VENULE: 'vertical-vessels', VEIN: 'vein',
  LYMPH_INITIAL: 'lymphatic', LYMPH_COLLECTOR: 'lymphatic', NERVE_FASCICLE: 'nerve-plexus',
  CUTANEOUS_NERVE: 'cutaneous-nerve', TOUCH_DOME: 'touch-dome', RUFFINI: 'ruffini', PACINIAN: 'pacinian',
  FAT_LOBULE: 'fat-lobule', SEPTUM: 'fat-septum', FASCIA: 'fascia',
}
const CELL_LABEL = {
  corneocyte: 'corneocyte', granular: 'granular-cell', spinous: 'spinous-cell', basal: 'basal-cell', mitotic: 'mitosis',
  melanocyte: 'melanocyte', langerhans: 'langerhans', merkel: 'merkel-cell', tcell: 't-cell', ienf: 'ienf',
  fibroblast: 'fibroblast', myofibroblast: 'myofibroblast', collagen: 'collagen', elastic: 'elastic-fibre',
  oxytalan: 'elastic-fibre', mast: 'mast-cell', macrophage: 'macrophage', endothelial: 'endothelial', pericyte: 'pericyte',
  rbc: 'rbc', platelet: 'clot', fibrin: 'clot', adipocyte: 'adipocyte', eccrineClear: 'eccrine-cells',
  eccrineDark: 'eccrine-cells', myoepithelial: 'eccrine-cells', sebocyte: 'sebocyte', bacteriaCoccus: 's-epidermidis',
  hypha: 'hyphae', atypicalKeratinocyte: 'atypia', naevusCell: 'naevus-nest', melanomaCell: 'pagetoid',
  sunburnCell: 'sunburn-cell',
}
const PART_LABEL = [
  [/shaft|hair\b/i, 'hair'], [/bulb/i, 'hair-bulb'], [/papilla/i, 'hair-papilla'], [/club/i, 'club-hair'],
  [/bulge/i, 'bulge'], [/sebac/i, 'sebaceous-gland'], [/apm|arrector/i, 'arrector-pili'], [/palisade/i, 'palisade'],
  [/infund|orifice/i, 'infundibulum'], [/coil/i, 'eccrine-coil'], [/acro/i, 'acrosyringium'], [/duct/i, 'eccrine-duct'],
  [/pore/i, 'sweat-pore'],
]

/**
 * labelForPick(hit, { H, has(id), kindOf(structureId), roleOf(follicleId) }) -> label id | null.
 * Structure first (capsule kind / cell kind / follicle part), then the tissue layer at the hit, chosen for the zoom.
 */
export function labelForPick(hit, { H = 20, has = () => true, kindOf = () => null, roleOf = () => null } = {}) {
  if (!hit) return null
  const first = (...ids) => ids.find((id) => id && has(id)) ?? null
  const sid = hit.structureId === null || hit.structureId === undefined ? '' : String(hit.structureId)
  const z = hit.point?.[2] ?? 0
  const fol = /F(\d\d)/.exec(sid)
  const role = fol ? roleOf(`F${fol[1]}`) : null
  const follicleLabel = () =>
    role === 'catagenT' ? 'follicle-catagen' : role && role.startsWith('telogen') ? 'follicle-telogen' : 'follicle-anagen'
  const resolveKind = (k) => {
    if (!k) return null
    if (k === 'hair') return role && role.endsWith('V') ? 'hair-vellus' : 'hair-terminal'
    if (k === 'follicle') return follicleLabel()
    if (k === 'plexus') return z > -0.7 ? 'sup-plexus' : 'deep-plexus'
    if (k === 'fascia') return hit.layer === 'DF' || z < -4.5 ? 'deep-fascia' : 'superficial-fascia'
    return k
  }
  if (sid) {
    const capKind = kindOf(sid)
    const byKind = resolveKind(capKind ? KIND_LABEL[capKind] : null)
    if (byKind && has(byKind)) return byKind
    const cell = CELL_NAMES.find((c) => sid === c || sid.startsWith(`${c}:`) || sid.startsWith(`${c}#`) || sid.endsWith(`:${c}`))
    if (cell && CELL_LABEL[cell] && has(CELL_LABEL[cell])) return CELL_LABEL[cell]
    for (const [re, k] of PART_LABEL) {
      if (re.test(sid)) {
        const id = resolveKind(k)
        if (id && has(id)) return id
      }
    }
    if (fol && has(follicleLabel())) return follicleLabel()
  }
  const cellZoom = H < 0.3
  const mesoZoom = H < 4
  const top = (hit.normal?.[2] ?? 0) > 0.7
  switch (hit.layer) {
    case 'FILM':
      return first('sunscreen-film', 'stratum-corneum', 'surface')
    case 'SC':
      if (top && !cellZoom) return first('surface', 'epidermis')
      return cellZoom ? first('corneocyte', 'stratum-corneum') : mesoZoom ? first('stratum-corneum', 'epidermis') : first('epidermis')
    case 'SG':
      return cellZoom ? first('granular-cell', 'epidermis') : first('epidermis')
    case 'SS':
      return cellZoom ? first('spinous-cell', 'epidermis') : first('epidermis')
    case 'SB':
      return cellZoom ? first('basal-cell', 'epidermis') : mesoZoom ? first('dej', 'epidermis') : first('epidermis')
    case 'BLISTER':
      return first('dej', 'epidermis')
    case 'PAPILLARY':
      return mesoZoom ? first('papillary-dermis', 'dermis') : first('dermis')
    case 'RETICULAR':
      return cellZoom ? first('collagen', 'reticular-dermis') : mesoZoom ? first('reticular-dermis', 'dermis') : first('dermis')
    case 'SAT':
    case 'DAT':
      return cellZoom ? first('adipocyte', 'hypodermis') : first('hypodermis')
    case 'SF':
      return first('superficial-fascia', 'hypodermis')
    case 'DF':
      return first('deep-fascia', 'muscle')
    case 'MUSCLE':
      return first('muscle')
    default:
      return null
  }
}

// ---------------------------------------------------------------------------------------------
// Registry + overlay (browser)

const FACE_NORMALS = { '-x': [-1, 0, 0], '+x': [1, 0, 0], '-y': [0, -1, 0], '+y': [0, 1, 0] }
const NEAR_FACE_MM = 0.3 // §3 interior rule: "within 0.3 mm of the microtome plane" (also used for cut faces)
const RESOLVE_DYN_MS = 400 // brick: / loop: / function anchors re-resolve at most this often
const RETRY_NULL_MS = 600 // anchors that were not resolvable (bricks not streamed yet) are retried
// `cell` kind: a cell is seen only where it is exposed: on a cut face or the microtome plane (its section is the
// mosaic slice, so a centre within about one cell of the face), in the stratum corneum seen from above, in
// air along the line of sight (a wound bed), or in Glass. A basal cell 70 um under an opaque surface is not labelled.
const CELL_NEAR_MM = 0.015
const CUT_BODY_MM = { melanocyte: 0.004 } // the face cuts the 9 um body (micro/lattice.js MEL_BODY_UM); see SPEC-ERRATA LM-Q3 for Langerhans cells
const CELL_SC_SLACK_MM = 0.001
const DOT_RIM = 5.5 // px: a leader starts at the rim of its anchor dot (8 px dot + 1.5 px ring), not under it
const ALT_TESTS = 8 // nearest-instance fallback: visibility tests on the instances nearest the screen centre
/** QC UX-8: labels that lost the chip competition keep a bare dot only up to this many in the main view (the
 * highest-priority ones); the magnifier inset shows dots of highlighted labels only. */
export const MAX_BARE_DOTS = 5
/** QC UX-8: in a scenario's own view the lesson's labels (highlighted / §3.4 scenario labels) take the chips; other
 * labels get at most this many, and none while two or more highlighted chips are already on screen. */
export const CONTEXT_CHIPS = 3
/** QC A8: an interior structure is drawn on a cut face (or the microtome plane) only where its capsule crosses that
 * plane: instances of the label's structure kinds within SECTION_SEARCH_MM of the anchor are intersected with the
 * open planes within that distance, and the dot goes to the section nearest the anchor (none: ghost / hidden). */
const SECTION_SEARCH_MM = 0.45
/** Structure kinds that ARE a label's structure (the capsules the section shader draws on cut faces). */
const LABEL_CAPSULE_KINDS = {
  'follicle-anagen': ['FOLLICLE', 'ISTHMUS', 'INFUNDIBULUM', 'BULB'], 'follicle-telogen': ['FOLLICLE', 'ISTHMUS', 'INFUNDIBULUM', 'CLUB'],
  'follicle-catagen': ['FOLLICLE', 'ISTHMUS', 'CATAGEN_CORD'], 'hair-bulb': ['BULB'], 'hair-papilla': ['HAIR_PAPILLA'], 'club-hair': ['CLUB'],
  bulge: ['BULGE'], infundibulum: ['INFUNDIBULUM'], 'sebaceous-gland': ['SEBACEOUS', 'SEBACEOUS_DUCT'], 'arrector-pili': ['APM'],
  palisade: ['PALISADE'], 'eccrine-coil': ['ECCRINE_COIL'], 'eccrine-duct': ['ECCRINE_DUCT'], acrosyringium: ['ACROSYRINGIUM'],
  'vertical-vessels': ['VERTICAL_ARTERIOLE', 'VERTICAL_VENULE'], 'capillary-loop': ['CAPILLARY', 'BASKET'], lymphatic: ['LYMPH_INITIAL', 'LYMPH_COLLECTOR'],
  vein: ['VEIN'], 'cutaneous-nerve': ['CUTANEOUS_NERVE'], ruffini: ['RUFFINI'], pacinian: ['PACINIAN'],
}
/** QC A8: where a cell kind can be seen on a section: allowed layers, or the structure it belongs to. A cell label on a
 * cut face whose section point shows something else (a collagen bundle "on" a capillary lumen) is not drawn there. */
const DERMAL = ['PAPILLARY', 'RETICULAR']
const VESSELS = ['CAPILLARY', 'BASKET', 'ARTERIOLE', 'VENULE', 'VERTICAL_ARTERIOLE', 'VERTICAL_VENULE', 'VEIN', 'LYMPH_INITIAL', 'LYMPH_COLLECTOR']
const CELL_SITES = {
  corneocyte: { layers: ['SC', 'FILM'] }, granular: { layers: ['SG'] }, spinous: { layers: ['SS'] }, basal: { layers: ['SB'] },
  mitotic: { layers: ['SB', 'SS'] }, melanocyte: { layers: ['SB'] }, langerhans: { layers: ['SS', 'SB', 'SG'] }, merkel: { layers: ['SB'] },
  ienf: { layers: ['SB', 'SS', 'SG', 'PAPILLARY'] }, fibroblast: { layers: DERMAL, free: true }, collagen: { layers: DERMAL, free: true },
  elastic: { layers: DERMAL, free: true }, oxytalan: { layers: DERMAL, free: true }, mast: { layers: DERMAL, free: true },
  macrophage: { layers: DERMAL, free: true }, tcell: { layers: DERMAL.concat(['SB', 'SS']), free: true },
  endothelial: { struct: VESSELS }, pericyte: { struct: VESSELS }, rbc: { struct: VESSELS }, adipocyte: { layers: ['SAT', 'DAT'] },
  eccrineClear: { struct: ['ECCRINE_COIL'] }, eccrineDark: { struct: ['ECCRINE_COIL'] }, myoepithelial: { struct: ['ECCRINE_COIL'] },
  sebocyte: { struct: ['SEBACEOUS'] },
}
/** §3.3 `brick:` refs that name a group of cell kinds (the WP4 resolver accepts them too). */
const BRICK_GROUPS = { eccrine: ['eccrineClear', 'eccrineDark', 'myoepithelial'], bacteria: ['bacteriaCoccus', 'bacteriaRod'] }

function normaliseDef(defIn) {
  if (!defIn || !defIn.id) throw new Error('labels.register: def.id required')
  // WP5 display metadata (data/labels.js LABEL_DISPLAY: nudges, instance filters, focus points) under the def
  const def = LABEL_DISPLAY[defIn.id] ? { ...LABEL_DISPLAY[defIn.id], ...defIn } : defIn
  const band = def.band && BANDS[def.band] ? def.band : 'meso'
  const minH = def.minH ?? BANDS[band][0]
  const maxH = def.maxH ?? BANDS[band][1]
  return {
    ...def,
    text: def.text ?? def.id,
    description: def.description ?? '',
    kind: def.kind ?? 'interior',
    band,
    minH,
    maxH,
    priority: def.priority ?? DEFAULT_PRIORITY[band] ?? 5,
    sources: def.sources ?? [],
    group: def.group ?? 'scenario',
  }
}

/**
 * createLabels(ctx) -> { api (installed as ctx.labels), update(), markDirty(), setExploring(b), select(id),
 * onChange(fn), entries() }. api = { register, get, list, setHighlights, visible, visibleAll, highlights }.
 */
export function createLabels(ctx) {
  const layer = byId('labels')
  const svg = byId('leaders')
  const entries = new Map() // id -> entry
  const listeners = new Set()
  let highlights = new Set()
  let selected = null
  let exploring = false
  let dirty = true
  let stateVersion = 0
  let shownMain = []
  let shownAll = []
  let obstacles = []
  let obstaclesAt = -1e9
  // Only the last frame of each viewport is retained.
  let placements = new Map()
  let lastLayoutKey = ''
  let lastRetry = 0
  let order = 0
  const warned = new Set()
  const tmp = new Vector3()
  const camPosMain = new Vector3()
  const camPosMag = new Vector3()
  layer.setAttribute('role', 'group')
  layer.setAttribute('aria-label', 'Structure labels')

  const notify = () => {
    for (const fn of listeners) fn()
  }

  // ---- gestures that start on a chip or dot belong to the canvas (§5.19: the overlay never steals orbit gestures).
  // A drag (> 8 px) or a second finger re-dispatches the pointerdown to the canvas, where OrbitControls captures the
  // pointer; a quick second tap on a chip is the double-tap fly-to of §5.19 (to the point under it, at H / 4).
  const canvas = () => ctx.renderer?.domElement ?? null
  const gesture = new Map() // pointerId -> { init, x, y, forwarded }
  let lastChipTap = null
  let pickFromChip = false
  function forward(id) {
    const g = gesture.get(id)
    const cv = canvas()
    if (!g || g.forwarded || !cv) return
    g.forwarded = true
    lastForward = performance.now()
    cv.dispatchEvent(new PointerEvent('pointerdown', { ...g.init, bubbles: true, cancelable: true, composed: true }))
    // OrbitControls captures only the first pointer of a gesture; capture every forwarded one, so its moves and its
    // pointerup reach the canvas (OrbitControls and WP1's tap detector would otherwise keep a stale pointer)
    try {
      if (!cv.hasPointerCapture(id)) cv.setPointerCapture(id)
    } catch {
      // the pointer ended between the event and the forward: nothing to capture
    }
  }
  let lastForward = -1e9
  function onDown(ev) {
    gesture.set(ev.pointerId, {
      x: ev.clientX,
      y: ev.clientY,
      forwarded: false,
      init: {
        pointerId: ev.pointerId, pointerType: ev.pointerType, isPrimary: ev.isPrimary, clientX: ev.clientX, clientY: ev.clientY,
        screenX: ev.screenX, screenY: ev.screenY, button: ev.button, buttons: ev.buttons || 1, width: ev.width, height: ev.height,
        pressure: ev.pressure || 0.5, ctrlKey: ev.ctrlKey, shiftKey: ev.shiftKey, altKey: ev.altKey, metaKey: ev.metaKey,
      },
    })
    if (gesture.size > 1) for (const k of gesture.keys()) forward(k) // pinch with one finger on a chip
  }
  function onMove(ev) {
    const g = gesture.get(ev.pointerId)
    if (g && !g.forwarded && Math.hypot(ev.clientX - g.x, ev.clientY - g.y) > 8) forward(ev.pointerId)
  }
  const onEnd = (ev) => gesture.delete(ev.pointerId)
  // wherever the pointer ends (or if its chip vanished mid-press), drop it: a stale id must never be forwarded
  document.addEventListener('pointerup', onEnd, true)
  document.addEventListener('pointercancel', onEnd, true)
  // a finger that lands on the canvas while another rests on a chip makes it a two-finger gesture
  ctx.host?.addEventListener?.('pointerdown', () => {
    for (const k of gesture.keys()) forward(k)
  }, true)
  /** true when this tap completes a double tap (then the §5.19 fly-to runs instead of the chip action). Timing uses the
   * pointerup's input timestamp (as WP1's canvas detector does): a slow frame between the taps must not break it.
   * The fly-to goes to the point that was under the first tap, at the first tap's H / 4. */
  function doubleTap(ev, up) {
    const t = up && Math.hypot(up.x - ev.clientX, up.y - ev.clientY) < 12 ? up.t : ev.timeStamp
    const prev = lastChipTap
    lastChipTap = { t, x: ev.clientX, y: ev.clientY, H: ctx.viewports?.main?.H ?? 20, hit: null }
    if (!prev || t - prev.t > 300 || Math.hypot(ev.clientX - prev.x, ev.clientY - prev.y) > 12) {
      lastChipTap.hit = ctx.pick?.at?.(ev.clientX, ev.clientY) ?? null
      return false
    }
    lastChipTap = null
    clearTimeout(focusTimer)
    ctx.cameraApi?.markUserInteraction?.()
    const hit = prev.hit
    if (hit && hit.viewport === 'main') ctx.cameraApi.flyTo({ target: hit.point, H: prev.H / 4 })
    return true
  }
  let focusTimer = 0

  function wire(el, onTap) {
    let up = null
    el.addEventListener('pointerdown', onDown)
    el.addEventListener('pointermove', onMove)
    el.addEventListener('lostpointercapture', onEnd)
    el.addEventListener('pointerup', (ev) => (up = { t: ev.timeStamp, x: ev.clientX, y: ev.clientY }))
    el.addEventListener('click', (ev) => {
      ev.stopPropagation()
      if (performance.now() - lastForward < 500) return // the gesture went to the canvas (orbit / pinch)
      if (ev.detail > 0) {
        if (doubleTap(ev, up)) return
        // a pointer tap on a chip is still a tap on the view: WP1's `pick` fires for it (§5.11), the chip's label wins
        pickFromChip = true
        try {
          if (lastChipTap?.hit) ctx.bus.emit(EVENTS.PICK, { ...lastChipTap.hit, clientX: ev.clientX, clientY: ev.clientY })
        } finally {
          pickFromChip = false
        }
      }
      onTap(ev.detail > 0)
    })
    // the wheel over a chip zooms the view, as it does everywhere else on the canvas
    el.addEventListener('wheel', (ev) => {
      const cv = canvas()
      if (!cv) return
      ev.preventDefault()
      cv.dispatchEvent(new WheelEvent('wheel', { deltaX: ev.deltaX, deltaY: ev.deltaY, deltaMode: ev.deltaMode, clientX: ev.clientX, clientY: ev.clientY, screenX: ev.screenX, screenY: ev.screenY, ctrlKey: ev.ctrlKey, shiftKey: ev.shiftKey, bubbles: true, cancelable: true }))
    }, { passive: false })
  }

  function makeEls(e) {
    const chip = h('button', {
      class: 'chip',
      text: e.def.text,
      attrs: { type: 'button', title: e.def.description || null, 'aria-describedby': null },
      dataset: { labelId: e.id },
      hidden: true,
    })
    wire(chip, (pointer) => activate(e.id, true, pointer))
    const dot = h('button', {
      class: 'dot',
      attrs: { type: 'button', tabindex: '-1', 'aria-label': e.def.text, title: `${e.def.text}: ${e.def.description}` },
      dataset: { dotId: e.id },
      hidden: true,
    })
    wire(dot, () => activate(e.id, false))
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line')
    line.setAttribute('class', 'leader')
    line.style.display = 'none'
    // a dark halo line under every leader (the .zo-halo pattern), so the ivory line survives pale dermis and fat
    const halo = document.createElementNS('http://www.w3.org/2000/svg', 'line')
    halo.setAttribute('class', 'leader-halo')
    halo.style.display = 'none'
    layer.append(dot, chip)
    svg.append(halo, line)
    e.els = { chip, dot, line, halo }
    e.measured = false
  }

  /** Chip clicked (focus = fly to it) or dot tapped (info only). A pointer click flies after the 300 ms double-tap
   * window (a second tap turns it into the fly-to of §5.19); keyboard activation flies at once. */
  function activate(id, focus, pointer = false) {
    ctx.bus.emit(EVENTS.LABEL_SELECT, { id })
    if (!focus) return
    clearTimeout(focusTimer)
    if (pointer) focusTimer = setTimeout(() => focusOn(id), 300)
    else focusOn(id)
  }
  function focusOn(id) {
    const e = entries.get(id)
    if (!e) return
    exploring = true
    if (e.def.kind === 'interior' && !ctx.display?.glass && !ctx.display?.microtome) ctx.bus.emit(EVENTS.SETTING_SET, { key: 'glass', value: true })
    const f = e.def.focus
    const cur = ctx.cameraApi?.getView?.() ?? null
    let view = null
    if (f && e.world && typeof e.def.anchor === 'string' && e.def.anchor.startsWith('face:')) {
      // a chip whose anchor was slid along its face (or moved onto the microtome cap) flies to where it is drawn
      view = { target: [...e.world], dir: f.dir === 'face-on' ? faceDir(e) : f.dir, H: f.H }
    } else if (f && e.world && (e.altUsed || e.def.slide)) {
      // drawn at another instance of the structure (or slid over the skin top): fly to the one the user sees
      view = { target: [...e.world], H: f.H }
    } else {
      const H = f?.H ?? (e.def.maxH ? Math.min(ctx.viewports?.main?.H ?? 20, e.def.maxH * 0.6) : ctx.viewports?.main?.H ?? 20)
      let p = null
      try {
        p = ctx.anchors.get(f?.target ?? e.def.anchor, { viewport: 'main', target: cur?.target ?? [0, 0, 0], H }) ?? null
      } catch {
        p = null
      }
      if (p && Number.isFinite(p[0])) view = { target: [p[0], p[1], p[2]], dir: f?.dir === 'face-on' ? faceDir(e) : f?.dir, H }
      // a cell whose bricks are not live yet (e.g. chosen in the structure index from the Block view, QC UX-19): fly to
      // the radial face at the depth of its layer (or to a capillary loop); its bricks stream in there and the chip
      // appears on its section
      if (!view && e.def.kind === 'cell') view = cellHome(e, H)
    }
    // QC UX-13: a hair card flies to where the hair leaves the skin, not to a point of the shaft in the air
    if (view && e.def.focusParam !== undefined && typeof e.worldRef === 'string' && /@[\d.]+$/.test(e.worldRef)) {
      try {
        const q = ctx.anchors.get(e.worldRef.replace(/@[\d.]+$/, `@${e.def.focusParam}`)) ?? null
        if (q && Number.isFinite(q[0])) view.target = [q[0], q[1], q[2]]
      } catch {
        // the anchor family has no such parameter: keep the drawn point
      }
    }
    if (!view) return ctx.bus.emit(EVENTS.FOCUS_REQUEST, { labelId: id })
    // QC UX-13 / UX-22: centre the structure in the part of the canvas the panels and the bottom sheet leave free (a
    // tap on a phone raises the sheet to half height right after)
    const narrow = window.matchMedia?.('(max-width: 899px)').matches
    const sheetState = narrow && byId('sheet')?.dataset.state === 'peek' ? 'half' : null
    const dir = Array.isArray(view.dir) ? view.dir : cur?.dir
    const zt = ctx.solid?.zTop?.(clamp(view.target[0], -5, 5), clamp(view.target[1], -5, 5)) ?? null
    if (dir) view.target = offsetIntoView(view.target, dir, view.H, visibleRect({ narrow, sheetState }), surfaceNormalAt(view.target, zt))
    if (!view.dir && dir) view.dir = dir
    ctx.bus.emit(EVENTS.FOCUS_REQUEST, view)
  }

  /** Where a kind of cell can be found on the radial (-y) face: { target, dir, H } or null. */
  function cellHome(e, H) {
    const ref = typeof e.def.anchor === 'string' && e.def.anchor.startsWith('brick:') ? e.def.anchor.slice(6) : null
    const site = CELL_SITES[(BRICK_GROUPS[ref] ?? [ref])[0]]
    if (!site) return null
    const cur = ctx.viewports?.main?.target ?? [0, -5, 0]
    const x = clamp(cur[0], -4.5, 4.5)
    if (site.struct?.includes('CAPILLARY')) {
      try {
        const q = ctx.anchors.get('loop:nearest', { viewport: 'main', target: [x, -5, 0], H })
        if (q) return { target: [q[0], q[1], q[2]], H }
      } catch {
        return null
      }
      return null
    }
    const DEPTH = { FILM: 0.004, SC: 0.009, SG: 0.02, SS: 0.04, SB: 0.068, PAPILLARY: 0.15, RETICULAR: 0.6, SAT: 2.4, DAT: 4.375 }
    const d = DEPTH[site.layers?.[0]]
    if (d === undefined) return null
    const y = -5 + 1e-4
    const z = d > DERIVED.papillaryReticularMm ? remapDepth(-d, ctx.settings?.hypodermisMm ?? 3.5, x, y) : (ctx.solid?.zTop?.(x, y) ?? 0) - d
    return { target: [x, y, z], dir: [0, -0.94, 0.34], H }
  }

  /** Outward normal of a face label's face (or of the microtome cap that replaced it), as a view direction. */
  function faceDir(e) {
    const f = e.drawFace ?? e.face
    if (!f) return undefined
    const n = FACE_NORMALS[`${f.sign < 0 ? '-' : '+'}${f.axis}`]
    return [n[0] * 0.94, n[1] * 0.94, 0.34] // face-on, slightly from above so the surface edge stays in view
  }

  function register(defIn) {
    const def = normaliseDef(defIn)
    const old = entries.get(def.id)
    if (old) removeEntry(old)
    const e = { id: def.id, def, user: true, manual: false, cache: new Map(), w: 0, h: 0, order: order++ }
    entries.set(def.id, e)
    makeEls(e)
    dirty = true
    notify()
    const handle = {
      setVisible(b) {
        e.user = !!b
        dirty = true
      },
      highlight(b) {
        e.manual = !!b
        dirty = true
      },
      remove() {
        if (entries.get(e.id) === e) {
          removeEntry(e)
          entries.delete(e.id)
          dirty = true
          notify()
        }
      },
    }
    return handle
  }

  function removeEntry(e) {
    e.els?.chip.remove()
    e.els?.dot.remove()
    e.els?.line.remove()
    e.els?.halo.remove()
    if (selected === e.id) selected = null
  }

  const api = {
    register,
    get: (id) => entries.get(id)?.def ?? null,
    list: () => [...entries.keys()],
    setHighlights(ids) {
      const next = new Set(ids ?? [])
      if (next.size === highlights.size && [...next].every((i) => highlights.has(i))) return
      highlights = next
      dirty = true
    },
    /** ids of the chips shown after declutter in the main view (LEAD RESOLUTION LR-5) */
    visible: () => [...shownMain],
    /** ids of all chips shown (main view + magnifier) */
    visibleAll: () => [...shownAll],
    highlights: () => [...highlights],
  }

  // ---- anchors --------------------------------------------------------------------------------
  function resolve(e, vpId, view) {
    const ref = e.def.anchor
    if (ref === null || ref === undefined) return null
    if (Array.isArray(ref)) return ref
    const dyn = typeof ref === 'function' || /^(brick|loop):/.test(ref)
    const key = dyn ? vpId : '*'
    const now = performance.now()
    let c = e.cache.get(key)
    // frozen (screenshots, tests): no wall-clock throttles, so a frame after the bricks arrive has its labels
    const frozen = !!ctx.frozen
    if (c && c.v === stateVersion && (!dyn || (!frozen && now - c.at < RESOLVE_DYN_MS)) && !(c.p === null && (frozen || now - c.at > RETRY_NULL_MS))) return c.p
    let p = null
    try {
      p = ctx.anchors.get(ref, view) ?? null
    } catch (err) {
      if (!warned.has(ref)) {
        warned.add(ref)
        // builders publish their anchors during boot; an unknown name is a typo or a builder that has not landed
        console.warn(`[skin-deep] label '${e.id}': anchor '${typeof ref === 'string' ? ref : 'fn'}' not resolvable (${err.message})`)
      }
      p = null
    }
    // the WP4 resolver keeps a null until the next view or state change, even once the bricks around the target have
    // streamed in (a camera that stops at a cell view would never get its labels): ask the live instances directly
    // (or keeps a far instance found before the bricks at the target were live)
    if (typeof ref === 'string' && ref.startsWith('brick:')) {
      const T = view?.target
      const dist = (q) => (T ? Math.hypot(q[0] - T[0], q[1] - T[1], q[2] - T[2]) : 0)
      // (LM) 0.9 H, about the half-diagonal of the field (was 0.5 H): on the sun +3 h cell view the resolver's
      // face-cut melanocyte, 41 um to the side of the target at H 0.08, was dropped for a live one 7.5 um behind the
      // face, which the section does not draw (its pin stood on plain basal cells)
      if (!p || dist(p) > Math.max(0.02, 0.9 * (view?.H ?? 1))) {
        const q = nearestLive(ref.slice(6), view)
        if (q && (!p || dist(q) < dist(p))) p = q
      }
    }
    if (!c) e.cache.set(key, (c = { p: null, at: 0, v: -1 }))
    c.p = p && Number.isFinite(p[0]) ? [p[0], p[1], p[2]] : null
    c.at = now
    c.v = stateVersion
    return c.p
  }

  /** Nearest live, visible instance of a cell kind (or §3.3 kind group) to the view target, or null. */
  function nearestLive(kindRef, view) {
    const micro = ctx.micro
    if (!micro?.instancesOf) return null
    const kinds = BRICK_GROUPS[kindRef] ?? [kindRef]
    const T = view?.target
    if (!T || !kinds.every((k) => CELL_NAMES.includes(k))) return null
    let best = null
    let bestD = Infinity
    for (const k of kinds) {
      let list = []
      try {
        list = micro.instancesOf(k, 2500) ?? []
      } catch {
        list = []
      }
      for (const { point: q } of list) {
        const dd = (q[0] - T[0]) ** 2 + (q[1] - T[1]) ** 2 + (q[2] - T[2]) ** 2
        if (dd < bestD) {
          bestD = dd
          best = q
        }
      }
    }
    return best
  }

  // ---- nearest-instance fallback (data/labels.js `alt`) -------------------------------------------
  const altCache = new Map() // ref -> { p, v }
  function resolveRef(ref) {
    let c = altCache.get(ref)
    if (c && c.v === stateVersion) return c.p
    let p = null
    try {
      p = ctx.anchors.get(ref) ?? null
    } catch {
      p = null // a part this follicle / gland does not publish
    }
    if (!c) altCache.set(ref, (c = { p: null, v: -1 }))
    c.p = p && Number.isFinite(p[0]) ? [p[0], p[1], p[2]] : null
    c.v = stateVersion
    return c.p
  }
  const ROLE_FILTERS = {
    terminal: (it) => !!it.terminal,
    vellus: (it) => it.terminal === false,
    anagen: (it) => String(it.role ?? '').startsWith('anagen'),
    catagen: (it) => String(it.role ?? '').startsWith('catagen'),
    telogen: (it) => String(it.role ?? '').startsWith('telogen'),
  }
  function altRefs(e) {
    if (e.altRefs) return e.altRefs
    const a = e.def.alt
    const list = ctx.layout?.[a.from]
    if (!Array.isArray(list)) return []
    const keep = ROLE_FILTERS[a.where] ?? (() => true)
    const items = list.filter((it) => it && it.id && keep(it))
    e.altRefs = []
    for (const pr of a.params ?? [undefined]) {
      for (const it of items) e.altRefs.push(`${it.id}${a.part ? `.${a.part}` : ''}${pr === undefined ? '' : `@${pr}`}`)
    }
    return e.altRefs
  }
  /** The visible instance of e's structure nearest the viewport centre: { p, ax, ay, vis } or null. Instances are
   * tested nearest-first; a fully visible one wins over a ghost (highlighted labels only). */
  function bestAlt(e, vp, camPos, display, hl, offX, offY, main) {
    const r = vp.rect
    const cx = offX + r.x + r.w / 2
    const cy = offY + r.y + r.h / 2
    const mt = display?.microtome ?? null
    const cands = []
    // (LM) through Glass every instance behind the target shows too, and one far behind it can project nearer the
    // centre than the one the view is aimed at (tour stop 6 at rest: F18's palisade, 4.2 mm behind F16's, took the
    // 'Lanceolate nerve endings' pin, which then jumped to F16 as the hair rose). In Glass an instance's distance
    // from the target's depth plane counts a quarter of its on-screen distance.
    const T = vp.target
    let fwd = null
    if (display?.glass && Array.isArray(T) && vp.mmPerPx > 0) {
      const f = [T[0] - camPos.x, T[1] - camPos.y, T[2] - camPos.z]
      const len = Math.hypot(f[0], f[1], f[2])
      if (len > 0) fwd = f.map((v) => v / len)
    }
    for (const ref of altRefs(e)) {
      const p = resolveRef(ref)
      if (!p || removed(p, mt)) continue
      const s = project(p, vp.camera, r, offX, offY)
      if (!s || (main && underObstacle(s.ax, s.ay))) continue
      const depth = fwd ? Math.abs((p[0] - T[0]) * fwd[0] + (p[1] - T[1]) * fwd[1] + (p[2] - T[2]) * fwd[2]) : 0
      cands.push({ p, ref, ax: s.ax, ay: s.ay, d: Math.hypot(s.ax - cx, s.ay - cy) + (fwd ? (0.25 * depth) / vp.mmPerPx : 0) })
    }
    cands.sort((a, b) => a.d - b.d)
    let ghost = null
    for (let i = 0; i < Math.min(cands.length, ALT_TESTS); i++) {
      const v = visibility(e, adjustAnchor(e, cands[i].ref, cands[i].p), null, camPos, display, hl, cands[i].ref)
      if (v.vis === 'hide') continue
      // the dot goes where the structure is actually drawn (its section on a cut face): re-project
      const s = v.p === cands[i].p ? cands[i] : project(v.p, vp.camera, r, offX, offY)
      if (!s || (main && underObstacle(s.ax, s.ay))) continue
      const out = { p: v.p, ref: cands[i].ref, ax: s.ax, ay: s.ay, vis: v.vis }
      if (v.vis === 'show') return out
      if (!ghost) ghost = out
    }
    return ghost
  }
  /** A cell label whose nearest instance is buried: candidates are the brick resolver's instance nearest to points
   * lifted from the view target toward the camera (favouring the exposed face / surface) and the 16 live instances
   * nearest the target; the first one this camera can actually see wins: { p, ax, ay, vis: 'show' } or null. Cached
   * like dynamic anchors. */
  function bestCell(e, vp, view, camPos, display, hl, offX, offY, main) {
    const now = performance.now()
    const vpKey = view?.viewport ?? 'main'
    let c = e.cellAlt?.[vpKey]
    if (!c || c.v !== stateVersion || ctx.frozen || now - c.at > RESOLVE_DYN_MS) {
      const T = view?.target
      const pts = []
      if (T) {
        const dx = camPos.x - T[0]
        const dy = camPos.y - T[1]
        const dz = camPos.z - T[2]
        const len = Math.hypot(dx, dy, dz) || 1
        for (const lift of [0.008, 0.02, 0.05]) {
          const k = Math.min(lift, 0.9 * len) / len
          let q = null
          try {
            q = ctx.anchors.get(e.def.anchor, { ...view, target: [T[0] + dx * k, T[1] + dy * k, T[2] + dz * k] }) ?? null
          } catch {
            q = null
          }
          if (q && Number.isFinite(q[0]) && !pts.some((o) => o[0] === q[0] && o[1] === q[1] && o[2] === q[2])) pts.push([q[0], q[1], q[2]])
        }
        // then the live instances nearest the target (the resolver returns one per query)
        const kinds = BRICK_GROUPS[e.def.anchor.slice(6)] ?? [e.def.anchor.slice(6)]
        if (ctx.micro?.instancesOf && kinds.every((kd) => CELL_NAMES.includes(kd))) {
          const near = []
          for (const kd of kinds) {
            let list = []
            try {
              list = ctx.micro.instancesOf(kd, 2500) ?? []
            } catch {
              list = []
            }
            for (const { point: q } of list) near.push([(q[0] - T[0]) ** 2 + (q[1] - T[1]) ** 2 + (q[2] - T[2]) ** 2, q])
          }
          near.sort((a, b) => a[0] - b[0])
          for (let i = 0; i < Math.min(near.length, CUT_BODY_MM[e.def.anchor.slice(6)] ? 64 : 16); i++) pts.push(near[i][1])
        }
      }
      e.cellAlt ??= {}
      e.cellAlt[vpKey] = c = { at: now, v: stateVersion, pts }
    }
    const mt = display?.microtome ?? null
    for (const q of c.pts) {
      if (removed(q, mt)) continue
      const v = visibility(e, q, null, camPos, display, false)
      if (v.vis !== 'show') continue
      const s = project(v.p, vp.camera, vp.rect, offX, offY)
      if (!s || (main && underObstacle(s.ax, s.ay))) continue
      return { p: v.p, ax: s.ax, ay: s.ay, vis: 'show' }
    }
    return null
  }
  // Clear the whole 8 px anchor and its ring, including subpixel rounding.
  const underObstacle = (ax, ay) => obstacles.some((o) => ax >= o.x - 6 && ax <= o.x + o.w + 6 && ay >= o.y - 6 && ay <= o.y + o.h + 6)

  const removed = (p, mt) => !!mt && (mt.axis === 'y' ? p[1] < mt.pos - 1e-6 : p[0] < mt.pos - 1e-6)

  /** A face label whose face the microtome removed moves onto the cap at the same depth (§3 `face` kind). */
  function faceInfo(e, p, mt) {
    if (!e.face) {
      try {
        e.face = typeof e.def.anchor === 'string' && e.def.anchor.startsWith('face:') ? parseFace(e.def.anchor.slice(5)) : false
      } catch {
        e.face = false
      }
    }
    const f = e.face
    if (!f) return { p, n: null }
    const n = FACE_NORMALS[`${f.sign < 0 ? '-' : '+'}${f.axis}`]
    if (!mt || f.axis !== mt.axis || f.sign > 0 || !(mt.pos > -5)) return { p, n }
    const pos = Math.min(5, mt.pos)
    const x = f.axis === 'x' ? pos : f.coord
    const y = f.axis === 'y' ? pos : f.coord
    let z
    if (f.depthMm > DERIVED.papillaryReticularMm) z = remapDepth(-f.depthMm, ctx.settings?.hypodermisMm ?? 3.5, x, y)
    else z = (ctx.solid?.zTop?.(x, y) ?? 0) - f.depthMm
    return { p: [x, y, z], n }
  }

  /** Open section planes (front-facing block faces that were not cut away, and the microtome plane) within `near`
   * of p: [{ k: axis index, c: plane coordinate, d: distance }], nearest first. */
  function openPlanes(p, cam, mt, near = NEAR_FACE_MM) {
    const out = []
    const faces = [
      [p[0] + 5, [-1, 0, 0], 'x', -1],
      [5 - p[0], [1, 0, 0], 'x', 1],
      [p[1] + 5, [0, -1, 0], 'y', -1],
      [5 - p[1], [0, 1, 0], 'y', 1],
    ]
    for (const [d, n, axis, sign] of faces) {
      if (d < 0 || d > near) continue
      if (mt && mt.axis === axis && sign < 0 && mt.pos > -5) continue // that face was cut away
      if ((cam.x - p[0]) * n[0] + (cam.y - p[1]) * n[1] > 0) out.push({ k: axis === 'x' ? 0 : 1, c: 5 * sign, d })
    }
    if (mt) {
      const k = mt.axis === 'y' ? 1 : 0
      const d = p[k] - mt.pos
      // the cut face looks toward -axis: seen only by a camera on the removed side
      if (d >= 0 && d < near && (k === 0 ? cam.x : cam.y) < mt.pos) out.push({ k, c: mt.pos, d })
    }
    return out.sort((a, b) => a.d - b.d)
  }
  const nearOpenFace = (p, cam, mt, near = NEAR_FACE_MM) => openPlanes(p, cam, mt, near).length > 0

  // ---- QC A8: interior structures on cut faces are labelled at their section, never through the face ---------
  let capCache = null
  let capCount = -1
  function capsulesOfKinds(kinds) {
    const caps = ctx.capsules
    if (!caps?.list) return []
    if (caps.count !== capCount || !capCache) {
      capCount = caps.count
      capCache = new Map()
      for (const c of caps.list()) {
        const k = typeof c.kind === 'number' ? KIND_NAMES[c.kind] : c.kind
        if (!capCache.has(k)) capCache.set(k, [])
        capCache.get(k).push(c)
      }
    }
    return kinds.flatMap((k) => capCache.get(k) ?? [])
  }
  function segPointDist(p, a, b) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]
    const l2 = d[0] * d[0] + d[1] * d[1] + d[2] * d[2]
    const t = l2 > 0 ? clamp(((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1] + (p[2] - a[2]) * d[2]) / l2, 0, 1) : 0
    return Math.hypot(p[0] - a[0] - t * d[0], p[1] - a[1] - t * d[1], p[2] - a[2] - t * d[2])
  }
  /** A baseline point at the live tissue (WP2's mapToLive; hypodermis remap only when no state). */
  function toLive(q) {
    try {
      if (ctx.state) return mapToLive(q, ctx.state)
    } catch {
      // fall through
    }
    return [q[0], q[1], remapDepth(q[2], ctx.settings?.hypodermisMm ?? 3.5, q[0], q[1])]
  }
  /** A capsule's end points at the live tissue (cached per state version). */
  const liveCache = new WeakMap()
  function liveEnds(cap) {
    let c = liveCache.get(cap)
    if (!c || c.v !== stateVersion) liveCache.set(cap, (c = { v: stateVersion, ends: [toLive(cap.a), toLive(cap.b)] }))
    return c.ends
  }

  /** Where a capsule (a -> b, radii ra, rb) meets the plane x_k = c: the crossing point of its axis, or the projection
   * of the end whose cap reaches the plane; null when it does not reach it. */
  function capsulePlane(a, b, ra, rb, k, c) {
    const da = a[k] - c
    const db = b[k] - c
    let q = null
    if (da * db <= 0 && da !== db) {
      const t = da / (da - db)
      q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
    } else if (Math.abs(da) <= Math.abs(db) ? Math.abs(da) < ra : Math.abs(db) < rb) q = Math.abs(da) <= Math.abs(db) ? [...a] : [...b]
    if (q) q[k] = c
    return q
  }
  /** Section point of e's structure near p on an open plane, or null (no capsule of that structure crosses one).
   * Labels with no capsule kinds fall back to a tight 50 um rule (their anchor must lie on the plane). */
  const sectionCache = new Map() // (label, anchor, open planes, state version) -> section point | null
  function sectionPoint(e, p, cam, mt) {
    const planes = openPlanes(p, cam, mt, SECTION_SEARCH_MM)
    if (!planes.length) return null
    const key = `${e.id}|${p[0].toFixed(4)},${p[1].toFixed(4)},${p[2].toFixed(4)}|${planes.map((pl) => `${pl.k}:${pl.c}`).join(',')}|${stateVersion}`
    if (sectionCache.has(key)) return sectionCache.get(key)
    const q = sectionPointUncached(e, p, planes, mt)
    if (sectionCache.size > 2000) sectionCache.clear()
    sectionCache.set(key, q)
    return q
  }
  function sectionPointUncached(e, p, planes, mt) {
    const kinds = LABEL_CAPSULE_KINDS[e.id]
    if (!kinds) {
      const pl = planes[0]
      if (pl.d > 0.05) return null
      const q = [...p]
      q[pl.k] = pl.c
      return q
    }
    const hMm = ctx.settings?.hypodermisMm ?? 3.5
    let best = null
    let bd = Infinity
    for (const cap of capsulesOfKinds(kinds)) {
      // capsules are registered at baseline (LR-3). The live tissue differs from baseline only in z per column (zone
      // elevation such as a weal or plaque moves dermal structures with the dermis; WP2's mapToLive, the inverse of
      // the section shader's sda_toBaseZ), so the crossing with a vertical plane is found at baseline and then mapped
      const a0 = [cap.a[0], cap.a[1], remapDepth(cap.a[2], hMm, cap.a[0], cap.a[1])]
      const b0 = [cap.b[0], cap.b[1], remapDepth(cap.b[2], hMm, cap.b[0], cap.b[1])]
      if (segPointDist(p, a0, b0) - Math.max(cap.ra, cap.rb ?? cap.ra) > SECTION_SEARCH_MM + 0.3) continue // another instance
      for (const pl of planes) {
        const qb = capsulePlane(cap.a, cap.b, cap.ra, cap.rb ?? cap.ra, pl.k, pl.c)
        if (!qb || Math.abs(qb[0]) > 5 || Math.abs(qb[1]) > 5) continue
        const q = toLive(qb)
        if (removed(q, mt)) continue
        const d = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2])
        if (d < bd) {
          bd = d
          best = q
        }
      }
    }
    return best
  }
  /** The drawn anchor of a structure whose published point is not on it (LABEL_DISPLAY `midChain`: the arrector pili
   * is labelled at the arc-length middle of its capsule chain, between bulge and insertion; QC A8). */
  function adjustAnchor(e, ref, p) {
    const part = e.def.midChain
    if (!part || typeof ref !== 'string' || !p) return p
    if (Number(ctx.state?.zones?.[0]?.fields?.hair?.apm ?? 0) > 0.05) return p // goosebumps: the posed anchor follows the pose
    const id = `${ref.split('.')[0]}.${part}`
    const chain = capsulesOfKinds(LABEL_CAPSULE_KINDS[e.id] ?? []).filter((c) => c.id === id)
    if (!chain.length) return p
    const segs = chain.map(liveEnds)
    const lens = segs.map(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]))
    let half = lens.reduce((x, y) => x + y, 0) / 2
    for (let i = 0; i < segs.length; i++) {
      if (half <= lens[i] || i === segs.length - 1) {
        const t = lens[i] > 0 ? Math.min(1, half / lens[i]) : 0
        const [a, b] = segs[i]
        return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
      }
      half -= lens[i]
    }
    return p
  }

  function occludedFree(p, cam) {
    const solid = ctx.solid
    if (!solid?.inside) return false
    const at = (t) => solid.inside(p[0] + (cam.x - p[0]) * t, p[1] + (cam.y - p[1]) * t, p[2] + (cam.z - p[2]) * t)
    const N = 24
    for (let i = 1; i < N; i++) if (at(i / N)) return true
    // (FF-V2) a camera tens of um from a cut face looks through a sliver of tissue the 24 even steps jump over:
    // sample the camera end geometrically as well
    for (let k = 6; k <= 18; k++) if (at(1 - 0.5 ** k)) return true
    return false
  }

  /** -> { vis: 'show' | 'ghost' | 'hide', p } for an anchor point seen from cam; p is where the dot is drawn (an
   * interior structure's section on a cut face, a cell's section on its plane), else the anchor itself. */
  function visibility(e, p, n, cam, display, hl) {
    const kind = e.def.kind
    const mt = display?.microtome ?? null
    const R = (vis, q = p) => ({ vis, p: q })
    if (removed(p, mt)) return R('hide')
    if (kind === 'face') {
      if (!n) return R('show')
      return R((cam.x - p[0]) * n[0] + (cam.y - p[1]) * n[1] + (cam.z - p[2]) * n[2] > 0 ? 'show' : 'hide')
    }
    if (kind === 'surface') return R(cam.z > p[2] ? 'show' : 'hide')
    if (kind === 'interior') {
      if (display?.glass) return R('show')
      // QC A8: on an opaque face only where the structure is cut by it (never a solid dot over plain dermis)
      const q = sectionPoint(e, p, cam, mt)
      if (q) return R('show', q)
      return R(hl ? 'ghost' : 'hide')
    }
    if (kind === 'free') return R(occludedFree(p, cam) ? (hl ? 'ghost' : 'hide') : 'show')
    if (kind === 'cell') {
      if (e.def.where && !whereOk(e.def.where, p)) return R('hide') // e.g. parakeratosis: only in the plaque (QC F24)
      // the resolver returns only live instances; the cell must also be exposed to this camera
      if (display?.glass) return R('show')
      const q = cellExposed(e, p, cam, mt)
      if (q) return R('show', q)
      return R(hl ? 'ghost' : 'hide')
    }
    return R('show')
  }

  /** LABEL_DISPLAY `where`: { path: 'sc.parakeratosis', min } on the tissue fields at the instance (cached per state). */
  const whereCache = new Map()
  function whereOk(w, p) {
    if (!ctx.state) return true
    const key = `${w.path}|${p[0].toFixed(3)},${p[1].toFixed(3)}|${stateVersion}`
    let ok = whereCache.get(key)
    if (ok === undefined) {
      let v = sampleTissue(ctx.state, p[0], p[1])
      for (const k of w.path.split('.')) v = v?.[k]
      ok = Number(v ?? 0) > (w.min ?? 0)
      if (whereCache.size > 4000) whereCache.clear()
      whereCache.set(key, ok)
    }
    return ok
  }

  /** QC A8: does the section at q show what a cell of this kind belongs to (its layer or its structure)? Cached. */
  const siteCache = new Map()
  function siteOk(e, q) {
    const ref = typeof e.def.anchor === 'string' && e.def.anchor.startsWith('brick:') ? e.def.anchor.slice(6) : null
    const kinds = BRICK_GROUPS[ref] ?? (ref ? [ref] : [])
    const site = CELL_SITES[kinds[0]]
    if (!site || !ctx.state) return true
    const key = `${kinds[0]}|${q[0].toFixed(4)},${q[1].toFixed(4)},${q[2].toFixed(4)}|${stateVersion}`
    let ok = siteCache.get(key)
    if (ok === undefined) {
      let r = null
      try {
        r = layerAt(q[0], q[1], q[2], ctx.state, { capsules: ctx.capsules })
      } catch {
        r = null
      }
      if (!r || r.woundFill !== WOUND_FILL.NONE) ok = true // wound fills: granulation, clot, scar hold these cells
      else {
        const layer = LAYER_NAMES[r.layer]
        // capillary loops are analytic (WP2 loopFrame), not capsules: a section point inside a loop limb is vessel
        const sk = r.structureId ? kindOf(String(r.structureId)) : layer === 'PAPILLARY' && inCapillaryLoop(q) ? 'CAPILLARY' : null
        if (site.struct) ok = !!sk && site.struct.includes(sk)
        else ok = site.layers.includes(layer) && !(site.free && sk && sk !== 'FAT_LOBULE' && sk !== 'SEPTUM' && sk !== 'FASCIA')
      }
      if (siteCache.size > 4000) siteCache.clear()
      siteCache.set(key, ok)
    }
    return ok
  }

  /** Is q inside (lumen or wall of) the capillary loop of the papilla nearest it? (WP2's JS twin of the loop path) */
  function inCapillaryLoop(q) {
    let fr = null
    try {
      const a = loopApex(q[0], q[1], ctx.state)
      fr = a ? loopFrame(a.i, a.j, ctx.state) : null
    } catch {
      fr = null
    }
    if (!fr || q[2] > fr.apex + fr.rV + 0.002) return false
    const wall = 0.0006 // endothelium ~0.5 um beyond the lumen radius
    for (let i = 0; i <= 48; i++) {
      const { p, limb } = fr.point(i / 48)
      const r = (limb < 0.5 ? fr.rA : fr.rV) + wall
      if (Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < r + 0.0015) return true
    }
    return false
  }

  /** A live cell is seen on a front-facing cut face or the microtome plane (within about one cell: drawn at its
   * section there, if the section shows its layer / structure), in the top of the stratum corneum from above, or
   * wherever the line of sight leaves the tissue right at it (a wound bed). -> drawn point | null */
  function cellExposed(e, p, cam, mt) {
    // an instance centred outside the excised block (a fibre crossing a face) is drawn only up to the face
    if (Math.abs(p[0]) > 5.002 || Math.abs(p[1]) > 5.002) return null
    const pl = openPlanes(p, cam, mt, CELL_NEAR_MM)[0]
    if (pl) {
      // (LM) a melanocyte / Langerhans cell is drawn on the face only where the face cuts its body (WP4 LM-4); one
      // further behind is hidden by its neighbours' sections, and its pin stood on plain keratinocytes
      const body = CUT_BODY_MM[typeof e.def.anchor === 'string' ? e.def.anchor.slice(6) : '']
      if (body && pl.d > body) return null
      const q = [...p]
      q[pl.k] = pl.c
      return siteOk(e, q) ? q : null
    }
    const solid = ctx.solid
    if (!solid?.inside) return p
    // in the stratum corneum (or a film on it) seen from above: the top of the tissue
    const st = ctx.state ? layerStack(p[0], p[1], ctx.state) : null
    if (st && p[2] > st.scBot - CELL_SC_SLACK_MM && cam.z > st.zTop) return p
    const dx = cam.x - p[0]
    const dy = cam.y - p[1]
    const dz = cam.z - p[2]
    const len = Math.hypot(dx, dy, dz)
    if (!(len > CELL_NEAR_MM)) return p
    const t0 = CELL_NEAR_MM / len
    for (let i = 0; i <= 12; i++) {
      const t = t0 + (1 - t0) * (i / 12) ** 2
      if (solid.inside(p[0] + dx * t, p[1] + dy * t, p[2] + dz * t)) return null
    }
    return p
  }

  // ---- layout obstacles (UI panels the chips must not sit under) -------------------------------
  // 'magnifier-toggle' is listed apart from 'magnifier': in the bottom-sheet layout it hangs below the frame;
  // 'magnifier-reopen' (the "Show magnifier" button left where a closed inset was) is a control too (FF-6)
  const OBSTACLE_IDS = ['topbar', 'mode-tabs', 'panel-right', 'info-card', 'gauges', 'variant-controls', 'panel-left', 'timeline', 'scalebar', 'presets', 'magnifier', 'magnifier-toggle', 'magnifier-reopen', 'notice-truescale', 'notice-he', 'coach', 'sheet', 'refs-panel', 'structure-index', 'help']
  function refreshObstacles(base) {
    obstacles = []
    for (const el of [...OBSTACLE_IDS.map(byId), document.querySelector('#more-menu[open] .menu-list')]) {
      // Position-fixed panels (especially the phone sheet) have a null
      // offsetParent even when visible. A hidden box has zero dimensions.
      if (!el || el.hidden) continue
      const r = el.getBoundingClientRect()
      if (r.width < 2 || r.height < 2) continue
      obstacles.push({ x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height })
    }
  }

  // ---- per-update --------------------------------------------------------------------------------
  function measure(e) {
    const { chip } = e.els
    const wasHidden = chip.hidden
    chip.hidden = false
    chip.style.transform = 'translate3d(-9999px,-9999px,0)'
    e.w = Math.ceil(chip.offsetWidth) || 8 * e.def.text.length + 20
    e.h = Math.ceil(chip.offsetHeight) || 24
    // presentation only: on touch the chip's 44 px box holds a smaller drawn pill (style.css `.chip::before`); the
    // leader meets the drawn pill, so remember how far it is inset from the box
    const drawn = parseFloat(getComputedStyle(chip, '::before').height)
    e.inset = drawn > 0 && drawn < e.h ? (e.h - drawn) / 2 : 0
    chip.hidden = wasHidden
    e.measured = e.w > 0
    e.measuredHl = chip.classList.contains('hl')
  }

  function update() {
    dirty = false
    const vpMain = ctx.viewports?.main
    if (!vpMain || !ctx.camera || !layer) return
    const base = layer.getBoundingClientRect()
    const host = ctx.host?.getBoundingClientRect?.() ?? base
    const offX = host.left - base.left
    const offY = host.top - base.top
    const layoutKey = `${Math.round(base.width)}x${Math.round(base.height)}`
    const now = performance.now()
    if (layoutKey !== lastLayoutKey) {
      placements.clear()
      for (const e of entries.values()) e.measured = false
    }
    if (layoutKey !== lastLayoutKey || now - obstaclesAt > 500) {
      lastLayoutKey = layoutKey
      obstaclesAt = now
      refreshObstacles(base)
    }
    const display = ctx.display ?? {}
    const state = ctx.state
    const settings = ctx.settings ?? {}
    const cap = chipCap({ tier: ctx.tier, width: base.width })
    const vpMag = ctx.viewports.magnifier
    const magOn = !!(vpMag?.active && vpMag.rect)
    const aspect = vpMain.rect.w / Math.max(1, vpMain.rect.h)
    const Hmain = Math.min(vpMain.H, vpMain.H * aspect) // portrait phones: the narrower visible extent (LR-11)
    const Hmag = magOn ? Math.min(vpMag.H, vpMag.H * (vpMag.rect.w / Math.max(1, vpMag.rect.h))) : 0
    // while the camera is at the scenario's view (no user move, H within x1.6 of the keyframe's H), only highlighted
    // labels take chips; a zoom away from it (wheel, preset, __skin.view, flight) counts as exploring
    const autoH = state?.view?.H ?? (vpMain.rect.w < vpMain.rect.h ? vpMain.H : 20)
    const away = Math.abs(Math.log(vpMain.H / autoH)) > Math.log(1.6)
    const scenarioView = !exploring && !away // the camera is where the scenario put it
    const viewMain = { viewport: 'main', target: vpMain.target, H: vpMain.H }
    const viewMag = magOn ? { viewport: 'magnifier', target: vpMag.target, H: vpMag.H } : null
    const candMain = []
    const candMag = []
    let pendingNull = false
    vpMain.camera.updateMatrixWorld()
    camPosMain.setFromMatrixPosition(vpMain.camera.matrixWorld)
    if (magOn) {
      vpMag.camera.updateMatrixWorld()
      camPosMag.setFromMatrixPosition(vpMag.camera.matrixWorld)
    }

    for (const e of entries.values()) {
      e.next = null
      const d = e.def
      if (!e.user || d.kind === '-' || d.anchor === null || d.anchor === undefined) continue
      if (d.requires === 'rstl' && !state?.overlays?.rstl) continue
      if (d.requires === 'showRare' && !settings.showRare) continue
      const hl = highlights.has(e.id) || e.manual || selected === e.id
      // a §3.4 scenario label names a stage of the story (clot, scab, scar, sunburn cell, ...): shown only while the
      // scenario highlights it, so a wound at 5 h is never labelled "Scar" (INTEGRATION, SPEC-ERRATA INT-12)
      if (!hl && Object.prototype.hasOwnProperty.call(SCENARIO_LABELS, e.id)) continue
      let opMain = bandOpacity(Hmain, d.minH, d.maxH)
      const opMag = magOn ? bandOpacity(Hmag, d.minH, d.maxH) : 0
      let vpId = 'main'
      if (opMain < 0.15 && opMag >= 0.15) vpId = 'magnifier'
      else if (opMain < 0.15) {
        // (FF-V2) ... in the scenario's own view; once the user explores to a zoom outside the label's band (the
        // Cell preset from stop 1) a scenario highlight no longer forces it ("Hair shaft" pinned on a 25 um field)
        if (!hl || !(scenarioView || e.manual || selected === e.id)) continue
        opMain = 1 // a highlighted label always shows in the main view (scenario asked for it)
      }
      const vp = vpId === 'main' ? vpMain : vpMag
      const camPos = vpId === 'main' ? camPosMain : camPosMag
      const last = placements.get(e.id)
      const prev = last?.viewport === vpId && Math.abs(Math.log(last.H / vp.H)) < 0.25 ? last : null
      const p0 = resolve(e, vpId, vpId === 'main' ? viewMain : viewMag)
      // a cell / loop anchor may resolve once its bricks stream in; named anchors change only with the state
      const dynRef = typeof d.anchor === 'function' || /^(brick|loop):/.test(d.anchor)
      // Reproject the same instance as long as it remains visible. Always
      // resolve it against the current tissue and repeat occlusion checks.
      let pl = null
      if (prev?.altRef && d.alt) {
        const q = resolveRef(prev.altRef)
        if (q) {
          const v = visibility(e, adjustAnchor(e, prev.altRef, q), null, camPos, display, hl, prev.altRef)
          const scr = v.vis === 'show' && project(v.p, vp.camera, vp.rect, offX, offY)
          if (scr && (vpId !== 'main' || !underObstacle(scr.ax, scr.ay))) pl = { ...scr, ...v, ref: prev.altRef }
        }
      }
      e.altUsed = !!pl
      if (!pl && p0) pl = placeAnchor(e, p0, vp, camPos, display, hl, offX, offY, aspect, vpId === 'main', prev)
      // a structure with many instances (follicles, glands, vessels) whose tabled instance is not visible here is
      // labelled at its nearest visible instance (data/labels.js `alt`; e.g. F00's bulb lies outside the block)
      if ((!pl || pl.vis !== 'show') && d.alt) {
        const a = bestAlt(e, vp, camPos, display, hl, offX, offY, vpId === 'main')
        if (a && (!pl || a.vis === 'show')) {
          pl = a
          e.altUsed = true
        }
      }
      // a cell label whose nearest instance is buried moves to the nearest exposed live instance of that kind
      if ((!pl || pl.vis !== 'show') && d.kind === 'cell' && typeof d.anchor === 'string' && d.anchor.startsWith('brick:')) {
        const a = bestCell(e, vp, vpId === 'main' ? viewMain : viewMag, camPos, display, hl, offX, offY, vpId === 'main')
        if (a) pl = a
      }
      if (!pl) {
        if (dynRef) pendingNull = true // retried (bricks still streaming, or a stale far instance)
        continue
      }
      // QC UX-20: features that share an instance's anchor (lipid mortar and corneodesmosomes between corneocyte
      // plates) are drawn at their own place on it: the plate's overlapping edge, part way along its underside
      if (d.nudgeUm && pl.vis === 'show') {
        const q = nudged(pl.p, d.nudgeUm, vp.camera)
        const s2 = project(q, vp.camera, vp.rect, offX, offY)
        if (s2 && (vpId !== 'main' || !underObstacle(s2.ax, s2.ay))) pl = { ...pl, p: q, ax: s2.ax, ay: s2.ay }
      }
      e.world = pl.p
      e.worldRef = pl.ref ?? (typeof d.anchor === 'string' ? d.anchor : null)
      const { ax, ay, vis } = pl
      const op = vpId === 'main' ? (hl ? 1 : opMain) : hl ? 1 : opMag
      if (op < 0.15) continue
      if (!e.measured || e.measuredHl !== hl) {
        e.els.chip.classList.toggle('hl', hl)
        measure(e)
      }
      const cand = { id: e.id, ax, ay, w: e.w, h: e.h, priority: d.priority, highlighted: hl, chip: true, context: !hl, op, ghost: vis === 'ghost' }
      // (FF-V7) at cell zooms a cell is 100+ px wide and the 22 px leader set the chip on the cell it names (stop 10:
      // the Melanocyte chip covered the melanocyte): the leader of a cell label grows to ~4 um on screen, 22-48 px
      if (vpId === 'main' && d.kind === 'cell' && vp.mmPerPx > 0) cand.gap = Math.min(48, Math.max(22, 0.004 / vp.mmPerPx))
      cand.inset = e.inset
      cand.viewport = vpId
      cand.H = vp.H
      if (prev) cand.previous = prev
      e.next = cand
      ;(vpId === 'main' ? candMain : candMag).push(cand)
    }

    // QC UX-8: in the scenario's own view the lesson's labels take the chips: context labels get none while two or
    // more highlighted labels are on screen (the default tour view shows exactly its stop-1 highlights), else at
    // most CONTEXT_CHIPS; once the user explores, every label in band competes up to the cap
    const hlMag = candMag.filter((c) => c.highlighted).length
    const hlMain = candMain.filter((c) => c.highlighted).length
    const ctxMain = scenarioView ? (hlMain >= 2 ? 0 : CONTEXT_CHIPS) : Infinity
    const ctxMag = scenarioView ? 0 : 2
    const bounds = { x0: 4, y0: 4, x1: base.width - 4, y1: base.height - 4 }
    const centre = blockCentre(offX, offY) ?? { x: base.width / 2, y: base.height / 2 }
    // chips also keep off every other label's anchor dot
    const dotObs = (list, context) => list.filter((k) => context || k.highlighted).map((k) => ({ x: k.ax - 6, y: k.ay - 6, w: 12, h: 12, id: k.id }))
    // highlighted labels in the inset keep their chips ahead of the main view's unhighlighted ones (same total cap)
    const capMain = Math.max(candMain.filter((c) => c.highlighted).length, cap - Math.min(4, hlMag))
    const resMain = declutter(candMain, { cap: Math.min(cap, capMain), ctxCap: ctxMain, bounds, obstacles: obstacles.concat(dotObs(candMain, ctxMain)), centre })
    const nMain = resMain.filter((r) => r.placed).length
    let resMag = []
    if (candMag.length && magOn) {
      const r = vpMag.rect
      const mb = { x0: offX + r.x + 2, y0: offY + r.y + 2, x1: offX + r.x + r.w - 2, y1: offY + r.y + r.h - 2 }
      const badge = byId('magnifier-badge')
      const mobs = []
      for (const el of [badge, byId('magnifier-he'), byId('magnifier-scalebar'), byId('magnifier-close'), byId('magnifier-toggle')]) {
        if (!el || el.hidden || el.offsetParent === null) continue
        const b = el.getBoundingClientRect()
        mobs.push({ x: b.left - base.left, y: b.top - base.top, w: b.width, h: b.height })
      }
      resMag = declutter(candMag, { cap: Math.max(0, Math.min(4, cap - nMain)), ctxCap: ctxMag, bounds: mb, obstacles: mobs.concat(dotObs(candMag, ctxMag)) })
    }
    render(resMain, resMag, scenarioView)
    // An absent cell stays absent once streaming has finished. Camera and
    // tissue changes already mark the overlay dirty, even in frozen views.
    if (pendingNull && ctx.frozen) dirty = !ctx.micro?.idle?.()
    else if (pendingNull && now - lastRetry > RETRY_NULL_MS) {
      lastRetry = now
      setTimeout(() => (dirty = true), RETRY_NULL_MS)
    }
  }

  /** World anchor -> { p (drawn world point), ax, ay, vis } in this viewport, or null (hidden, off-screen, under a
   * panel). Face labels follow the microtome cap; layer bands and the skin top slide into view (WP5-3). */
  function placeAnchor(e, p0, vp, camPos, display, hl, offX, offY, aspect, main, prev) {
    const d = e.def
    e.drawFace = null
    let p = adjustAnchor(e, typeof d.anchor === 'string' ? d.anchor : null, p0)
    let n = null
    if (d.kind === 'face') ({ p, n } = faceInfo(e, p, display.microtome))
    // In Glass the corner itself may be outside the crop. Keep the same
    // exposed face until it turns away or slides behind a panel.
    if (display.glass && prev?.face && d.slide) {
      const mt = display.microtome
      const face = facesToward(camPos, mt).find((f) => f.axis === prev.face.axis && f.sign === prev.face.sign)
      if (face) {
        const q = slideToFace(e, face, vp, aspect, mt)
        const scr = project(q, vp.camera, vp.rect, offX, offY)
        if (scr && (!main || !underObstacle(scr.ax, scr.ay))) {
          e.drawFace = face
          return { ...scr, p: q, vis: 'show' }
        }
      }
    }
    // At block scale, hand a layer anchor around the common corner as
    // its face turns edge-on. Interpolate on the two planes in world
    // space so even during the handoff the pin stays on the named layer.
    if (e.face && d.slide && !display.glass && !display.microtome) {
      const f = e.face
      const axis = f.axis === 'x' ? 0 : 1
      const facing = f.sign * camPos[f.axis] - 5
      const side = camPos[f.coordAxis]
      // Narrow the handoff near a close crop or when the adjacent plane
      // is itself edge-on. This avoids a hard switch at a zoom threshold.
      const range = Math.min(0.34 * Math.hypot(camPos.x, camPos.y), vp.H - 7, Math.abs(side) - 5)
      if (Math.abs(facing) < range) {
        const t = Math.abs(facing) / range
        const weight = t * t * (3 - 2 * t)
        const next = { axis: f.coordAxis, coordAxis: f.axis, c: Math.sign(side) * 5, sign: Math.sign(side) }
        const q = [...p]
        if (facing > 0) {
          q[1 - axis] = next.c + (p[1 - axis] - next.c) * weight
        } else {
          const target = slideToFace(e, next, vp, aspect, null)
          q[1 - axis] = next.c
          q[axis] = p[axis] + (target[axis] - p[axis]) * weight
          n = FACE_NORMALS[`${next.sign < 0 ? '-' : '+'}${next.axis}`]
          e.drawFace = next
        }
        q[2] = faceHeight(e, q)
        p = q
      }
    }
    const v0 = visibility(e, p, n, camPos, display, hl)
    let vis = v0.vis
    p = v0.p
    if (vis === 'hide' && !d.slide) return null
    const r = vp.rect
    let scr = vis === 'hide' ? null : project(p, vp.camera, r, offX, offY)
    if (scr && main && underObstacle(scr.ax, scr.ay)) scr = null
    if (!scr && e.drawFace) {
      e.drawFace = null
      const original = faceInfo(e, p0, display.microtome)
      p = original.p
      n = original.n
    }
    if (!scr && d.slide) {
      // a layer band runs across the whole face (the skin top across the whole block): slide the anchor along it, at
      // the same depth, into view
      const q = e.face ? slideAlongFace(e, p, vp, aspect, display.microtome) : typeof d.anchor === 'string' && d.anchor.startsWith('surf:') ? slideOverSurface(e, vp, aspect) : null
      const vq = q ? visibility(e, q, n, camPos, display, hl).vis : 'hide'
      if (vq !== 'hide') {
        scr = project(q, vp.camera, r, offX, offY)
        if (scr && main && underObstacle(scr.ax, scr.ay)) scr = null
        if (scr) {
          p = q
          vis = vq
        }
      }
      // a layer band runs across EVERY face at the same depth: when its own face is turned away (e.g. the Layers
      // preset on the -x face, QC UX-4), label it on the face the camera looks at (the microtome cap included)
      if (!scr && e.face) {
        for (const F of facesToward(camPos, display.microtome)) {
          if (F.axis === e.face.axis && F.sign === e.face.sign) continue
          const q2 = slideToFace(e, F, vp, aspect, display.microtome)
          const s2 = q2 ? project(q2, vp.camera, r, offX, offY) : null
          if (!s2 || (main && underObstacle(s2.ax, s2.ay))) continue
          scr = s2
          p = q2
          vis = 'show'
          e.drawFace = F
          break
        }
      }
    }
    return scr ? { p, ax: scr.ax, ay: scr.ay, vis } : null
  }

  /** Block faces (and the microtome cap) facing the camera, best aligned first: [{ axis, sign, c, coordAxis }]. */
  function facesToward(cam, mt) {
    const out = []
    for (const [axis, sign] of [['x', -1], ['x', 1], ['y', -1], ['y', 1]]) {
      const c = mt && mt.axis === axis && sign < 0 && mt.pos > -5 && mt.pos < 5 ? mt.pos : 5 * sign
      const rel = (axis === 'x' ? cam.x : cam.y) - c
      if (rel * sign <= 0) continue
      const len = Math.hypot(cam.x, cam.y) || 1
      out.push({ axis, sign, c, coordAxis: axis === 'x' ? 'y' : 'x', score: (sign * (axis === 'x' ? cam.x : cam.y)) / len })
    }
    return out.sort((a, b) => b.score - a.score)
  }

  function faceHeight(e, q) {
    const depth = e.face.depthMm
    return depth > DERIVED.papillaryReticularMm
      ? remapDepth(-depth, ctx.settings?.hypodermisMm ?? 3.5, q[0], q[1])
      : (ctx.solid?.zTop?.(q[0], q[1]) ?? 0) - depth
  }

  /** e's layer depth on face F, at the view target's coordinate along it (staggered as slideAlongFace). */
  function slideToFace(e, F, vp, aspect, mt) {
    const ci = F.coordAxis === 'x' ? 0 : 1
    const stagger = ((e.order % 5) - 2) * 0.12 * vp.H * Math.max(0.5, aspect)
    const lo = mt && mt.axis === F.coordAxis && mt.pos > -5 ? Math.min(4.9, mt.pos + 0.1) : -4.9
    const q = [0, 0, 0]
    q[F.axis === 'x' ? 0 : 1] = F.c
    q[ci] = clamp(vp.target[ci] + stagger, lo, 4.9)
    q[2] = faceHeight(e, q)
    return q
  }

  /** A `surf:` label slid to the view target over the live skin top (staggered per label). */
  function slideOverSurface(e, vp, aspect) {
    const k = (e.order % 5) - 2
    const x = clamp(vp.target[0] + k * 0.1 * vp.H * Math.max(0.5, aspect), -4.9, 4.9)
    const y = clamp(vp.target[1] - 0.15 * vp.H, -4.9, 4.9)
    const z = ctx.solid?.zTop?.(x, y)
    return Number.isFinite(z) ? [x, y, z] : null
  }

  /** p moved by [right, down] um in the camera's screen-right direction and down in z (LABEL_DISPLAY nudgeUm). */
  function nudged(p, [right, down = 0], cam) {
    tmp.setFromMatrixColumn(cam.matrixWorld, 0)
    const k = right * 1e-3
    return [p[0] + tmp.x * k, p[1] + tmp.y * k, p[2] + tmp.z * k - down * 1e-3]
  }

  /** Anchor in overlay px, or null when behind the camera or outside the viewport rect. */
  function project(p, cam, r, offX, offY) {
    tmp.set(p[0], p[1], p[2]).project(cam)
    if (tmp.z > 1 || tmp.z < -1) return null
    const ax = offX + r.x + ((tmp.x + 1) / 2) * r.w
    const ay = offY + r.y + ((1 - tmp.y) / 2) * r.h
    if (ax < offX + r.x + 2 || ax > offX + r.x + r.w - 2 || ay < offY + r.y + 2 || ay > offY + r.y + r.h - 2) return null
    return { ax, ay }
  }

  /** Same face, same depth, coordinate moved to the view target (staggered per label so slid bands do not stack). */
  function slideAlongFace(e, p, vp, aspect, mt) {
    const f = e.face
    const ci = f.coordAxis === 'x' ? 0 : 1
    const stagger = ((e.order % 5) - 2) * 0.12 * vp.H * Math.max(0.5, aspect)
    // never into the half the microtome removed (the face is still there on the kept side)
    const lo = mt && mt.axis === f.coordAxis && mt.pos > -5 ? Math.min(4.9, mt.pos + 0.1) : -4.9
    const c = clamp(vp.target[ci] + stagger, lo, 4.9)
    const q = [p[0], p[1], p[2]]
    q[ci] = c
    q[2] = faceHeight(e, q)
    return q
  }

  /** Screen position of the block centre (chips prefer the side away from it). */
  function blockCentre(offX, offY) {
    const vp = ctx.viewports.main
    tmp.set(0, 0, -5).project(ctx.camera)
    if (tmp.z > 1 || tmp.z < -1) return null
    return { x: offX + vp.rect.x + ((tmp.x + 1) / 2) * vp.rect.w, y: offY + vp.rect.y + ((1 - tmp.y) / 2) * vp.rect.h }
  }

  function render(resMain, resMag, scenarioView) {
    placements = new Map()
    const dotIds = new Map()
    shownMain = []
    shownAll = []
    // QC UX-8: bare dots (labels that got no chip) only for the MAX_BARE_DOTS highest-ranked labels in the main view
    // and for highlighted labels in the inset; the rest of the dots are not drawn at all
    let bare = 0
    for (const [list, main] of [[resMain, true], [resMag, false]]) {
      for (const r of list) {
        if (!r.placed) {
          const hl = entries.get(r.id)?.next?.highlighted
          if (!hl && (scenarioView || !main || bare >= MAX_BARE_DOTS)) continue
          if (!hl) bare++
        }
        dotIds.set(r.id, r)
        if (r.placed) {
          const e = entries.get(r.id)
          placements.set(r.id, { ...r, rank: placements.size, viewport: e.next.viewport, H: e.next.H, face: e.drawFace, altRef: e.altUsed ? e.worldRef : null })
          shownAll.push(r.id)
          if (main) shownMain.push(r.id)
        }
      }
    }
    for (const e of entries.values()) {
      const { chip, dot, line, halo } = e.els
      const r = dotIds.get(e.id)
      const cand = e.next
      if (!r || !cand) {
        if (!chip.hidden) chip.hidden = true
        if (!dot.hidden) dot.hidden = true
        if (line.style.display !== 'none') line.style.display = halo.style.display = 'none'
        continue
      }
      // (polish 2) a chip at the edge of its zoom band was drawn at 15-40 % opacity: unreadable grey text over pale
      // tissue (noise, not a label). What is shown is legible: the band fade maps to 0.55..1 (the 0.15 cut-off for
      // showing a label at all is unchanged, and the chip's CSS opacity transition softens its arrival)
      const op = Math.min(1, 0.45 + 0.9 * cand.op).toFixed(2)
      dot.hidden = false
      dot.style.transform = `translate3d(${(r.ax - 4).toFixed(1)}px,${(r.ay - 4).toFixed(1)}px,0)`
      dot.style.opacity = op
      dot.classList.toggle('ghost', cand.ghost)
      dot.classList.toggle('hl', cand.highlighted)
      dot.classList.toggle('bare', !r.placed) // a pin whose chip found no room: drawn as a quiet speck
      if (r.placed) {
        chip.hidden = false
        chip.classList.toggle('hl', cand.highlighted)
        chip.classList.toggle('ghost', cand.ghost)
        chip.classList.toggle('sel', selected === e.id)
        chip.style.transform = `translate3d(${r.x.toFixed(1)}px,${r.y.toFixed(1)}px,0)`
        chip.style.opacity = op
        // leader: from the rim of the anchor dot to the nearest point of the chip's drawn pill (a stadium: the box
        // inset by e.inset, ends rounded at half its height), so the line meets the outline instead of a box corner
        const pr = Math.max(1, r.h / 2 - (e.inset ?? 0))
        const [, , sx, cy] = leaderOf(cand, r)
        const dx = r.ax - sx
        const dy = r.ay - cy
        const dl = Math.hypot(dx, dy)
        const gone = dl <= pr + DOT_RIM // the anchor is under (or touching) its own chip: nothing to draw
        if (!gone) {
          const lx = sx + (dx / dl) * pr
          const ly = cy + (dy / dl) * pr
          const x1 = (r.ax - (dx / dl) * DOT_RIM).toFixed(1)
          const y1 = (r.ay - (dy / dl) * DOT_RIM).toFixed(1)
          for (const ln of [halo, line]) {
            ln.setAttribute('x1', x1)
            ln.setAttribute('y1', y1)
            ln.setAttribute('x2', lx.toFixed(1))
            ln.setAttribute('y2', ly.toFixed(1))
            ln.style.opacity = op
          }
          line.setAttribute('class', `leader${cand.ghost ? ' ghost' : ''}${cand.highlighted ? ' hl' : ''}`)
        }
        line.style.display = halo.style.display = gone ? 'none' : ''
      } else {
        if (!chip.hidden) chip.hidden = true
        line.style.display = halo.style.display = 'none'
      }
    }
  }

  // ---- events ----------------------------------------------------------------------------------
  ctx.bus.on(EVENTS.STATE_CHANGED, ({ dirty: d }) => {
    if (!d || d.zones?.length || d.wound || d.settings || d.overrides) stateVersion++
    dirty = true
  })
  ctx.bus.on(EVENTS.SETTING_SET, () => {
    stateVersion++
    dirty = true
  })
  ctx.bus.on(EVENTS.VIEW_CHANGED, () => (dirty = true))
  ctx.bus.on(EVENTS.MAGNIFIER_RECT, () => {
    obstaclesAt = -1e9
    dirty = true
  })
  ctx.bus.on(EVENTS.SCENARIO_CHANGED, () => {
    exploring = false
    placements.clear()
    dirty = true
  })
  ctx.bus.on(EVENTS.SCENARIO_KEYFRAME, () => {
    placements.clear()
    if (ctx.engine?.current?.playing) exploring = false
    dirty = true
  })
  ctx.bus.on(EVENTS.LABEL_SELECT, ({ id }) => {
    selected = id ?? null
    dirty = true
  })
  ctx.bus.on(EVENTS.PICK, (hit) => {
    if (pickFromChip) return // the chip's own label is selected right after
    const id = pickToLabel(hit)
    if (id) ctx.bus.emit(EVENTS.LABEL_SELECT, { id, from: 'pick' })
  })
  ctx.controls?.addEventListener?.('start', () => {
    exploring = true
    dirty = true
  })

  let capsuleKinds = null
  let capsuleCount = -1
  function kindOf(sid) {
    const caps = ctx.capsules
    if (!caps?.list) return null
    if (caps.count !== capsuleCount) {
      capsuleCount = caps.count
      capsuleKinds = new Map(caps.list().map((c) => [c.id, c.kind]))
    }
    const k = capsuleKinds.get(sid)
    return typeof k === 'number' ? KIND_NAMES[k] : k ?? null
  }
  const roleOf = (fid) => ctx.layout?.follicles?.find((f) => f.id === fid)?.role ?? null

  function pickToLabel(hit) {
    const vp = hit?.viewport === 'magnifier' ? ctx.viewports.magnifier : ctx.viewports.main
    return labelForPick(hit, { H: vp?.H ?? 20, has: (id) => entries.has(id), kindOf, roleOf })
  }

  return {
    api,
    update,
    get dirty() {
      return dirty
    },
    markDirty() {
      dirty = true
    },
    invalidateLayout() {
      obstaclesAt = -1e9
      dirty = true
    },
    setExploring(b) {
      exploring = !!b
      dirty = true
    },
    select(id) {
      selected = id
      dirty = true
    },
    get selected() {
      return selected
    },
    onChange(fn) {
      listeners.add(fn)
      return () => listeners.delete(fn)
    },
    entries: () => [...entries.values()].map((e) => e.def),
    pickToLabel,
    /** fly to a label as a chip click does (structure index) */
    focus: (id) => focusOn(id),
  }
}
