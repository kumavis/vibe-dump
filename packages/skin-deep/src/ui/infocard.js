// src/ui/infocard.js — WP5. The short info card (§5.12 #info-card): in scenario mode the title, the live caption
// (<= 18 words, written by the scenario keyframes), a legend of the named zones (which part of the block is which
// condition) and an "About this scenario" disclosure with the caveats and sources; in structure mode (after a chip
// click, a dot tap, a tap on the tissue or the structure index: `label:select`) the label's plain-language
// description (<= 25 words), its §2 numbers with "estimate" badges for low-confidence values (§7.4) and its
// sources. Show, not tell: collapsed, the card is a title and one caption.

import { EVENTS } from '../core/contract.js'
import { A } from '../data/anatomy.js'
import { SOURCES } from '../data/sources.js'
import { LABEL_GROUPS } from '../data/labels.js'
import { h, byId, clear, setText, formatAnatomyValue, isEstimate } from './dom.js'
import { namedZones } from './zones-overlay.js'

const MODE_NAMES = { anatomy: 'Anatomy', care: 'Skin care', conditions: 'Conditions', cuts: 'Cuts' }
const SITE_NOTES = { DF: 'measured on the dorsal forearm', F: 'forearm value', G: 'general body value', D: 'derived' }
const BAND_NAMES = { macro: 'whole-block scale', meso: 'tissue scale', cell: 'cell scale' }

/** Short citation for chips: "Sandby-Møller 2003", "Bolognia JL", "WHO/WMO 2002". */
export function shortCite(id) {
  const s = SOURCES[id]
  if (!s) return id
  const year = /\b(1[89]\d\d|20\d\d)\b/.exec(s.cite)?.[1]
  let who = s.cite.split('(')[0].split(',')[0].split('. ')[0].trim().replace(/\.$/, '')
  if (/ et al$/.test(who)) who = who.replace(/ et al$/, ' et al.')
  return year && !who.includes(year) ? `${who} ${year}` : who
}

/** Plain-language place of a zone mask on this block (-x wrist side, +x elbow side, -y thumb side, +y little-finger side). */
export function zonePlace(mask) {
  if (!mask) return ''
  const side = (axis, sign) => (axis === 'x' ? (sign < 0 ? 'wrist-side' : 'elbow-side') : sign < 0 ? 'thumb-side' : 'little-finger-side')
  switch (mask.kind) {
    case 'all':
      return 'whole block'
    case 'half':
      return `${side(mask.axis, mask.sign)} half`
    case 'disc':
    case 'blob':
      return 'patch'
    case 'ring':
      return 'ring'
    case 'band':
      return 'band'
    case 'follicles':
      return 'around follicles'
    case 'woundBand':
      return 'along the wound'
    default:
      return ''
  }
}

export function createInfoCard(ctx, { labels, openRefs }) {
  const card = byId('info-card')
  const kicker = byId('info-kicker')
  const title = byId('info-title')
  const caption = byId('info-caption')
  const more = byId('info-more')
  const summary = byId('info-summary')
  const values = byId('info-values')
  const caveats = byId('info-caveats')
  const sources = byId('info-sources')
  const zones = byId('info-zones')
  const back = byId('info-back')
  const tpl = byId('estimate-badge')

  let mode = 'scenario'
  let def = null
  let structure = null
  let lastZonesKey = ''

  const badge = () => (tpl?.content?.firstElementChild ? tpl.content.firstElementChild.cloneNode(true) : h('span', { class: 'estimate', text: 'estimate' }))

  function renderSources(ids) {
    clear(sources)
    const list = (ids ?? []).filter((id) => SOURCES[id])
    if (!list.length) return
    sources.append(h('span', { class: 'src-head', text: 'Sources' }))
    const ul = h('ul', { class: 'src-list' })
    for (const id of list) {
      ul.append(h('li', {}, h('button', { class: 'src', text: shortCite(id), attrs: { type: 'button', title: SOURCES[id].cite }, on: { click: () => openRefs?.(id) } })))
    }
    sources.append(ul)
  }

  function scenarioTitle(state) {
    const stop = def.id === 'anatomy-tour' && def.keyframes[state?.keyframeIndex]
    return stop && state.keyframeIndex > 0 ? stop.label : def.title
  }

  function showScenario() {
    mode = 'scenario'
    structure = null
    card.dataset.mode = 'scenario'
    back.hidden = true
    if (!def) return
    setText(kicker, MODE_NAMES[def.mode] ?? '')
    setText(title, scenarioTitle(ctx.state))
    title.title = def.subtitle ?? ''
    setText(caption, ctx.state?.caption ?? '')
    setText(summary, 'About this scenario')
    clear(values)
    if (def.subtitle) values.append(h('p', { class: 'subtitle', text: def.subtitle }))
    clear(caveats)
    for (const c of def.caveats ?? []) caveats.append(h('li', { text: c }))
    renderSources(def.sources)
    lastZonesKey = ''
    renderZones(ctx.state)
  }

  function showStructure(id) {
    const d = labels.get(id)
    if (!d) return
    mode = 'structure'
    structure = id
    card.dataset.mode = 'structure'
    back.hidden = !def
    const group = LABEL_GROUPS.find((g) => g.id === d.group)?.name
    setText(kicker, [group, BAND_NAMES[d.band]].filter(Boolean).join(' \u00b7 '))
    setText(title, d.text)
    title.title = ''
    setText(caption, d.description)
    setText(summary, 'Numbers and sources')
    clear(values)
    const vs = (d.values ?? []).filter(([k]) => A[k])
    if (vs.length) {
      const dl = h('dl', { class: 'values' })
      for (const [k, name] of vs) {
        const row = A[k]
        const dd = h('dd', {}, h('span', { class: 'v', text: formatAnatomyValue(row) }))
        if (isEstimate(row)) dd.append(' ', badge())
        if (SITE_NOTES[row.site]) dd.append(h('span', { class: 'site', text: SITE_NOTES[row.site] }))
        dl.append(h('dt', { text: name }), dd)
      }
      values.append(dl)
    }
    zones.hidden = true
    clear(caveats)
    if (d.id === 'arrector-pili') caveats.append(h('li', { text: 'The muscle pulls on the follicle sheath. How far the root moves is an estimate. The imaging study examined abdominal skin.' }))
    if (d.id === 'vein' && ctx.layout?.vein?.mayBeAbsent) caveats.append(h('li', { text: 'Not every square centimetre of forearm has a cutaneous vein; this block has one.' }))
    if (d.kind === 'interior') caveats.append(h('li', { text: 'Inside the block: shown in Glass mode or where a cut face passes through it.' }))
    if (d.band === 'cell') caveats.append(h('li', { text: 'Cells appear only when you zoom in far enough; each is drawn at its true size.' }))
    renderSources(d.sources)
    card.classList.remove('collapsed-card')
  }

  function renderZones(state) {
    if (mode !== 'scenario' || !state) return
    // only zones that differ from the surrounding skin now (QC UX-7: no "Scar" band 8 h after the cut); the same
    // zones carry their legend colour on the model (zones-overlay.js)
    const named = namedZones(state)
    // FF-2: symbol key rows a scenario writes while its symbolic markers are drawn (state.props.legend =
    // [{ id, colour, text }], e.g. the UVB / UVA ray colours); listed under the zones with their own swatch
    const legend = Array.isArray(state.props?.legend) ? state.props.legend : []
    const key = named.map((z) => `${z.id}:${z.label}:${z.mask?.kind}:${z.mask?.axis}:${z.mask?.sign}`).join('|') + '#' + legend.map((l) => `${l.id}:${l.colour}:${l.text}`).join('|')
    if (key === lastZonesKey) return
    lastZonesKey = key
    clear(zones)
    zones.hidden = !named.length && !legend.length
    const seen = new Set()
    for (const z of named) {
      const t = `${z.label}${zonePlace(z.mask) ? ` \u2014 ${zonePlace(z.mask)}` : ''}`
      if (seen.has(t)) continue
      seen.add(t)
      zones.append(h('span', { class: 'zone', dataset: { zone: z.id } }, h('span', { class: 'zone-key', attrs: { 'aria-hidden': 'true' } }), t))
    }
    for (const l of legend) {
      // a short upright streak in the ray's colour (the markers are falling streaks)
      const sw = h('span', { class: 'zone-key legend-ray', attrs: { 'aria-hidden': 'true' }, style: { background: l.colour, width: '4px', height: '12px', margin: '2px 2.5px 0', borderRadius: '2px' } })
      zones.append(h('span', { class: 'zone legend', dataset: { legend: l.id } }, sw, l.text))
    }
  }

  back.addEventListener('click', () => {
    ctx.bus.emit(EVENTS.LABEL_SELECT, { id: null })
  })

  ctx.bus.on(EVENTS.SCENARIO_CHANGED, (p) => {
    def = p.def
    showScenario()
  })
  // A selected structure must not hide the next stop's narration.
  ctx.bus.on(EVENTS.PLAY, () => {
    if (mode === 'structure') ctx.bus.emit(EVENTS.LABEL_SELECT, { id: null })
  })
  ctx.bus.on(EVENTS.LABEL_SELECT, ({ id }) => {
    if (!id) {
      labels.select?.(null)
      showScenario()
    } else showStructure(id)
  })

  return {
    update(state, dirty) {
      if (mode === 'scenario' && def && (!dirty || dirty.caption)) {
        setText(title, scenarioTitle(state))
        setText(caption, state.caption ?? '')
      }
      if (mode === 'scenario' && (!dirty || dirty.zones?.length || dirty.any)) renderZones(state)
    },
    get mode() {
      return mode
    },
    get structure() {
      return structure
    },
    close() {
      if (mode === 'structure') ctx.bus.emit(EVENTS.LABEL_SELECT, { id: null })
    },
    expand(open = true) {
      more.open = open
    },
  }
}
