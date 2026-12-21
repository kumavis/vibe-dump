// src/ui/labels.js — WP5. The label registry installed as ctx.labels (§5.9) and its projected HTML overlay: one
// `#labels` div of chip buttons + anchor dots and one `#leaders` svg (render-tech §6.1). Anchors resolve through
// ctx.anchors; positions are projected with the viewport's camera and written with translate3d. Visibility per
// label = zoom band (§3, faded over the outer 25 % of the range in log H) x occlusion kind (face / surface /
// interior / free / cell) x the microtome half-space. Declutter is greedy by priority (highlighted first, then
// priority, then distance from the screen centre); dropped labels keep their anchor dot (tap / hover -> tooltip and
// info card); never more than the chip cap (12; 6 at tier 0 or below 900 px width). While the camera is where the
// scenario put it, only highlighted labels get chips (show, not tell: the default view shows exactly the tour
// stop-1 highlights); once the user moves the camera every label in band competes for a chip.
//
// The pure helpers (bandOpacity, chipCap, declutter, labelForPick) have no DOM access and are Node-checked.

import { Vector3 } from 'three'
import { EVENTS, CELL_NAMES, KIND_NAMES } from '../core/contract.js'
import { parseFace } from '../core/anchors.js'
import { layerStack, remapDepth } from '../core/layers.js'
import { DERIVED } from '../data/anatomy.js'
import { BANDS, DEFAULT_PRIORITY, SCENARIO_LABELS } from '../data/labels.js'
import { h, byId, clamp } from './dom.js'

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

/**
 * declutter(cands, { cap, bounds, obstacles, centre, gap, pad }) -> [{ id, placed, x, y, w, h, ax, ay }]
 * cands: [{ id, ax, ay, w, h, priority, highlighted, chip (may take a chip), dist? }]. Greedy: sort, then try 8
 * compass slots on 3 rings, preferring the side away from `centre`; a chip must lie inside `bounds`, off every
 * obstacle and off every chip already placed (pad px apart). At most `cap` chips; the rest are dots (placed false).
 * Deterministic for equal inputs.
 */
export function declutter(cands, { cap = 12, bounds, obstacles = [], centre = null, gap = 22, pad = 4 } = {}) {
  const c = centre ?? { x: (bounds.x0 + bounds.x1) / 2, y: (bounds.y0 + bounds.y1) / 2 }
  const order = cands
    .map((k) => ({ k, d: Math.hypot(k.ax - c.x, k.ay - c.y) }))
    .sort((p, q) => (q.k.highlighted ? 1 : 0) - (p.k.highlighted ? 1 : 0) || q.k.priority - p.k.priority || p.d - q.d || (p.k.id < q.k.id ? -1 : 1))
  const placed = []
  const out = []
  for (const { k } of order) {
    let slot = null
    if (k.chip && placed.length < cap) {
      const pref = Math.atan2(k.ay - c.y, k.ax - c.x)
      const angles = SLOT_ANGLES.slice().sort((a, b) => angDist(a, pref) - angDist(b, pref) || a - b)
      outer: for (const ring of RINGS) {
        const r = gap * ring
        for (const ang of angles) {
          const cx = Math.cos(ang)
          const sy = Math.sin(ang)
          const px = k.ax + r * cx
          const py = k.ay + r * sy
          const x = cx > 0.3 ? px : cx < -0.3 ? px - k.w : px - k.w / 2
          const y = sy > 0.3 ? py : sy < -0.3 ? py - k.h : py - k.h / 2
          const rect = { x, y, w: k.w, h: k.h }
          if (x < bounds.x0 || y < bounds.y0 || x + k.w > bounds.x1 || y + k.h > bounds.y1) continue
          if (placed.some((p) => overlaps(rect, p, pad))) continue
          if (obstacles.some((o) => o.id !== k.id && overlaps(rect, o, 0))) continue
          slot = rect
          break outer
        }
      }
    }
    if (slot) placed.push(slot)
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
const CELL_SC_SLACK_MM = 0.001
const ALT_TESTS = 8 // nearest-instance fallback: visibility tests on the instances nearest the screen centre
/** §3.3 `brick:` refs that name a group of cell kinds (the WP4 resolver accepts them too). */
const BRICK_GROUPS = { eccrine: ['eccrineClear', 'eccrineDark', 'myoepithelial'], bacteria: ['bacteriaCoccus', 'bacteriaRod'] }

function normaliseDef(def) {
  if (!def || !def.id) throw new Error('labels.register: def.id required')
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
    layer.append(dot, chip)
    svg.append(line)
    e.els = { chip, dot, line }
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
    // a chip whose anchor was slid along its face (or moved onto the microtome cap) flies to where it is drawn
    const f = e.def.focus
    if (f && e.world && typeof e.def.anchor === 'string' && e.def.anchor.startsWith('face:')) {
      ctx.bus.emit(EVENTS.FOCUS_REQUEST, { target: [...e.world], dir: f.dir === 'face-on' ? faceDir(e) : f.dir, H: f.H })
    } else if (f && e.world && (e.altUsed || e.def.slide)) {
      // drawn at another instance of the structure (or slid over the skin top): fly to the one the user sees
      ctx.bus.emit(EVENTS.FOCUS_REQUEST, { target: [...e.world], H: f.H })
    } else ctx.bus.emit(EVENTS.FOCUS_REQUEST, { labelId: id })
  }

  /** Outward normal of a face label's face (or of the microtome cap that replaced it), as a view direction. */
  function faceDir(e) {
    const f = e.face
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
      if (!p || dist(p) > Math.max(0.02, 0.5 * (view?.H ?? 1))) {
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
    for (const ref of altRefs(e)) {
      const p = resolveRef(ref)
      if (!p || removed(p, mt)) continue
      const s = project(p, vp.camera, r, offX, offY)
      if (!s || (main && underObstacle(s.ax, s.ay))) continue
      cands.push({ p, ax: s.ax, ay: s.ay, d: Math.hypot(s.ax - cx, s.ay - cy) })
    }
    cands.sort((a, b) => a.d - b.d)
    let ghost = null
    for (let i = 0; i < Math.min(cands.length, ALT_TESTS); i++) {
      const vis = visibility(e, cands[i].p, null, camPos, display, hl)
      if (vis === 'show') return { ...cands[i], vis }
      if (vis === 'ghost' && !ghost) ghost = { ...cands[i], vis }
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
          for (let i = 0; i < Math.min(near.length, 16); i++) pts.push(near[i][1])
        }
      }
      e.cellAlt ??= {}
      e.cellAlt[vpKey] = c = { at: now, v: stateVersion, pts }
    }
    const mt = display?.microtome ?? null
    for (const q of c.pts) {
      if (removed(q, mt)) continue
      const s = project(q, vp.camera, vp.rect, offX, offY)
      if (!s || (main && underObstacle(s.ax, s.ay))) continue
      if (visibility(e, q, null, camPos, display, false) === 'show') return { p: q, ax: s.ax, ay: s.ay, vis: 'show' }
    }
    return null
  }
  const underObstacle = (ax, ay) => obstacles.some((o) => ax >= o.x && ax <= o.x + o.w && ay >= o.y && ay <= o.y + o.h)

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
    if (f.depthMm > DERIVED.skinTotalMm) z = remapDepth(-f.depthMm, ctx.settings?.hypodermisMm ?? 3.5)
    else z = (ctx.solid?.zTop?.(x, y) ?? 0) - f.depthMm
    return { p: [x, y, z], n }
  }

  function nearOpenFace(p, cam, mt, near = NEAR_FACE_MM) {
    const faces = [
      [p[0] + 5, [-1, 0, 0], 'x', -1],
      [5 - p[0], [1, 0, 0], 'x', 1],
      [p[1] + 5, [0, -1, 0], 'y', -1],
      [5 - p[1], [0, 1, 0], 'y', 1],
    ]
    for (const [d, n, axis, sign] of faces) {
      if (d < 0 || d > near) continue
      if (mt && mt.axis === axis && sign < 0 && mt.pos > -5) continue // that face was cut away
      if ((cam.x - p[0]) * n[0] + (cam.y - p[1]) * n[1] > 0) return true
    }
    if (mt) {
      const c = mt.axis === 'y' ? p[1] : p[0]
      if (c - mt.pos >= 0 && c - mt.pos < near) return true
    }
    return false
  }

  function occludedFree(p, cam) {
    const solid = ctx.solid
    if (!solid?.inside) return false
    const N = 24
    for (let i = 1; i < N; i++) {
      const t = i / N
      if (solid.inside(p[0] + (cam.x - p[0]) * t, p[1] + (cam.y - p[1]) * t, p[2] + (cam.z - p[2]) * t)) return true
    }
    return false
  }

  /** -> 'show' | 'ghost' | 'hide' for an anchor point seen from cam. */
  function visibility(e, p, n, cam, display, hl) {
    const kind = e.def.kind
    const mt = display?.microtome ?? null
    if (removed(p, mt)) return 'hide'
    if (kind === 'face') {
      if (!n) return 'show'
      return (cam.x - p[0]) * n[0] + (cam.y - p[1]) * n[1] + (cam.z - p[2]) * n[2] > 0 ? 'show' : 'hide'
    }
    if (kind === 'surface') return cam.z > p[2] ? 'show' : 'hide'
    if (kind === 'interior') {
      if (display?.glass || nearOpenFace(p, cam, mt)) return 'show'
      return hl ? 'ghost' : 'hide'
    }
    if (kind === 'free') return occludedFree(p, cam) ? (hl ? 'ghost' : 'hide') : 'show'
    if (kind === 'cell') {
      // the resolver returns only live instances; the cell must also be exposed to this camera
      if (display?.glass || cellExposed(p, cam, mt)) return 'show'
      return hl ? 'ghost' : 'hide'
    }
    return 'show'
  }

  /** A live cell is seen on a front-facing cut face or the microtome plane (within about one cell), in the top of the
   * stratum corneum from above, or wherever the line of sight leaves the tissue right at it (a wound bed). */
  function cellExposed(p, cam, mt) {
    // an instance centred outside the excised block (a fibre crossing a face) is drawn only up to the face
    if (Math.abs(p[0]) > 5.002 || Math.abs(p[1]) > 5.002) return false
    if (nearOpenFace(p, cam, mt, CELL_NEAR_MM)) return true
    const solid = ctx.solid
    if (!solid?.inside) return true
    // in the stratum corneum (or a film on it) seen from above: the top of the tissue
    const st = ctx.state ? layerStack(p[0], p[1], ctx.state) : null
    if (st && p[2] > st.scBot - CELL_SC_SLACK_MM && cam.z > st.zTop) return true
    const dx = cam.x - p[0]
    const dy = cam.y - p[1]
    const dz = cam.z - p[2]
    const len = Math.hypot(dx, dy, dz)
    if (!(len > CELL_NEAR_MM)) return true
    const t0 = CELL_NEAR_MM / len
    for (let i = 0; i <= 12; i++) {
      const t = t0 + (1 - t0) * (i / 12) ** 2
      if (solid.inside(p[0] + dx * t, p[1] + dy * t, p[2] + dz * t)) return false
    }
    return true
  }

  // ---- layout obstacles (UI panels the chips must not sit under) -------------------------------
  const OBSTACLE_IDS = ['topbar', 'mode-tabs', 'panel-right', 'panel-left', 'timeline', 'scalebar', 'presets', 'magnifier', 'notice-truescale', 'sheet', 'refs-panel', 'structure-index', 'help']
  function refreshObstacles(base) {
    obstacles = []
    for (const id of OBSTACLE_IDS) {
      const el = byId(id)
      if (!el || el.hidden || el.offsetParent === null) continue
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
    const onlyHighlights = !exploring && !away && highlights.size > 0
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
        if (!hl) continue
        opMain = 1 // a highlighted label always shows in the main view (scenario asked for it)
      }
      const vp = vpId === 'main' ? vpMain : vpMag
      const camPos = vpId === 'main' ? camPosMain : camPosMag
      const p0 = resolve(e, vpId, vpId === 'main' ? viewMain : viewMag)
      // a cell / loop anchor may resolve once its bricks stream in; named anchors change only with the state
      const dynRef = typeof d.anchor === 'function' || /^(brick|loop):/.test(d.anchor)
      let pl = p0 ? placeAnchor(e, p0, vp, camPos, display, hl, offX, offY, aspect, vpId === 'main') : null
      e.altUsed = false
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
      e.world = pl.p
      const { ax, ay, vis } = pl
      const op = vpId === 'main' ? (hl ? 1 : opMain) : hl ? 1 : opMag
      if (op < 0.15) continue
      if (!e.measured || e.measuredHl !== hl) {
        e.els.chip.classList.toggle('hl', hl)
        measure(e)
      }
      const cand = { id: e.id, ax, ay, w: e.w, h: e.h, priority: d.priority, highlighted: hl, chip: hl || !onlyHighlights, op, ghost: vis === 'ghost' }
      e.next = cand
      ;(vpId === 'main' ? candMain : candMag).push(cand)
    }

    // only-highlights mode needs a highlighted label on screen; otherwise every visible label competes for a chip
    const hlMag = candMag.filter((c) => c.highlighted).length
    if (onlyHighlights && !candMain.some((c) => c.highlighted)) for (const c of candMain) c.chip = true
    const bounds = { x0: 4, y0: 4, x1: base.width - 4, y1: base.height - 4 }
    const centre = blockCentre(offX, offY) ?? { x: base.width / 2, y: base.height / 2 }
    // chips also keep off every other label's anchor dot
    const dotObs = (list) => list.map((k) => ({ x: k.ax - 6, y: k.ay - 6, w: 12, h: 12, id: k.id }))
    // highlighted labels in the inset keep their chips ahead of the main view's unhighlighted ones (same total cap)
    const capMain = Math.max(candMain.filter((c) => c.highlighted).length, cap - Math.min(4, hlMag))
    const resMain = declutter(candMain, { cap: Math.min(cap, capMain), bounds, obstacles: obstacles.concat(dotObs(candMain)), centre })
    const nMain = resMain.filter((r) => r.placed).length
    let resMag = []
    if (candMag.length && magOn) {
      const r = vpMag.rect
      const mb = { x0: offX + r.x + 2, y0: offY + r.y + 2, x1: offX + r.x + r.w - 2, y1: offY + r.y + r.h - 2 }
      const badge = byId('magnifier-badge')
      const mobs = []
      for (const el of [badge, byId('magnifier-scalebar'), byId('magnifier-close'), byId('magnifier-toggle')]) {
        if (!el || el.hidden || el.offsetParent === null) continue
        const b = el.getBoundingClientRect()
        mobs.push({ x: b.left - base.left, y: b.top - base.top, w: b.width, h: b.height })
      }
      resMag = declutter(candMag, { cap: Math.max(0, Math.min(4, cap - nMain)), bounds: mb, obstacles: mobs.concat(dotObs(candMag)) })
    }
    render(resMain, resMag)
    if (pendingNull && ctx.frozen) dirty = true // retried next frame
    else if (pendingNull && now - lastRetry > RETRY_NULL_MS) {
      lastRetry = now
      setTimeout(() => (dirty = true), RETRY_NULL_MS)
    }
  }

  /** World anchor -> { p (drawn world point), ax, ay, vis } in this viewport, or null (hidden, off-screen, under a
   * panel). Face labels follow the microtome cap; layer bands and the skin top slide into view (WP5-3). */
  function placeAnchor(e, p0, vp, camPos, display, hl, offX, offY, aspect, main) {
    const d = e.def
    let p = p0
    let n = null
    if (d.kind === 'face') ({ p, n } = faceInfo(e, p, display.microtome))
    let vis = visibility(e, p, n, camPos, display, hl)
    if (vis === 'hide' && !d.slide) return null
    const r = vp.rect
    let scr = vis === 'hide' ? null : project(p, vp.camera, r, offX, offY)
    if (scr && main && underObstacle(scr.ax, scr.ay)) scr = null
    if (!scr && d.slide) {
      // a layer band runs across the whole face (the skin top across the whole block): slide the anchor along it, at
      // the same depth, into view
      const q = e.face ? slideAlongFace(e, p, vp, aspect, display.microtome) : typeof d.anchor === 'string' && d.anchor.startsWith('surf:') ? slideOverSurface(e, vp, aspect) : null
      const vq = q ? visibility(e, q, n, camPos, display, hl) : 'hide'
      if (vq !== 'hide') {
        scr = project(q, vp.camera, r, offX, offY)
        if (scr && main && underObstacle(scr.ax, scr.ay)) scr = null
        if (scr) {
          p = q
          vis = vq
        }
      }
    }
    return scr ? { p, ax: scr.ax, ay: scr.ay, vis } : null
  }

  /** A `surf:` label slid to the view target over the live skin top (staggered per label). */
  function slideOverSurface(e, vp, aspect) {
    const k = (e.order % 5) - 2
    const x = clamp(vp.target[0] + k * 0.1 * vp.H * Math.max(0.5, aspect), -4.9, 4.9)
    const y = clamp(vp.target[1] - 0.15 * vp.H, -4.9, 4.9)
    const z = ctx.solid?.zTop?.(x, y)
    return Number.isFinite(z) ? [x, y, z] : null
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
    if (f.depthMm <= DERIVED.skinTotalMm) q[2] = (ctx.solid?.zTop?.(q[0], q[1]) ?? p[2] + f.depthMm) - f.depthMm
    return q
  }

  /** Screen position of the block centre (chips prefer the side away from it). */
  function blockCentre(offX, offY) {
    const vp = ctx.viewports.main
    tmp.set(0, 0, -5).project(ctx.camera)
    if (tmp.z > 1 || tmp.z < -1) return null
    return { x: offX + vp.rect.x + ((tmp.x + 1) / 2) * vp.rect.w, y: offY + vp.rect.y + ((1 - tmp.y) / 2) * vp.rect.h }
  }

  function render(resMain, resMag) {
    const placedIds = new Set()
    const dotIds = new Map()
    shownMain = []
    shownAll = []
    for (const [list, main] of [[resMain, true], [resMag, false]]) {
      for (const r of list) {
        dotIds.set(r.id, r)
        if (r.placed) {
          placedIds.add(r.id)
          shownAll.push(r.id)
          if (main) shownMain.push(r.id)
        }
      }
    }
    for (const e of entries.values()) {
      const { chip, dot, line } = e.els
      const r = dotIds.get(e.id)
      const cand = e.next
      if (!r || !cand) {
        if (!chip.hidden) chip.hidden = true
        if (!dot.hidden) dot.hidden = true
        if (line.style.display !== 'none') line.style.display = 'none'
        continue
      }
      const op = cand.op.toFixed(2)
      dot.hidden = false
      dot.style.transform = `translate3d(${(r.ax - 4).toFixed(1)}px,${(r.ay - 4).toFixed(1)}px,0)`
      dot.style.opacity = op
      dot.classList.toggle('ghost', cand.ghost)
      dot.classList.toggle('hl', cand.highlighted)
      if (placedIds.has(e.id)) {
        chip.hidden = false
        chip.classList.toggle('hl', cand.highlighted)
        chip.classList.toggle('ghost', cand.ghost)
        chip.classList.toggle('sel', selected === e.id)
        chip.style.transform = `translate3d(${r.x.toFixed(1)}px,${r.y.toFixed(1)}px,0)`
        chip.style.opacity = op
        // leader: anchor dot -> nearest point of the chip
        const lx = clamp(r.ax, r.x, r.x + r.w)
        const ly = clamp(r.ay, r.y, r.y + r.h)
        line.setAttribute('x1', r.ax.toFixed(1))
        line.setAttribute('y1', r.ay.toFixed(1))
        line.setAttribute('x2', lx.toFixed(1))
        line.setAttribute('y2', ly.toFixed(1))
        line.setAttribute('class', `leader${cand.ghost ? ' ghost' : ''}${cand.highlighted ? ' hl' : ''}`)
        line.style.opacity = op
        line.style.display = ''
      } else {
        if (!chip.hidden) chip.hidden = true
        line.style.display = 'none'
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
    dirty = true
  })
  ctx.bus.on(EVENTS.SCENARIO_KEYFRAME, () => {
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
  }
}
