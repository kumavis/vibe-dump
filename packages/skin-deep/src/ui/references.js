// src/ui/references.js — WP5. The references panel (#refs-panel, §5.14): "Sources for this view" (exactly the active
// scenario's `sources` first, then the sources of the highlighted / selected labels) above the full alphabetical
// list of Appendix A, plus the fixed note on estimates and dorsal-forearm data. Only ids in data/sources.js are
// ever shown (tools/check-wp5.mjs asserts that every id used anywhere exists there).

import { EVENTS } from '../core/contract.js'
import { SOURCES, SOURCES_NOTE, verificationOf } from '../data/sources.js'
import { h, byId, clear } from './dom.js'

const VERIFIED_TEXT = { web: 'checked online', knowledge: 'checked', textbook: 'textbook', unverified: 'unverified' }

/** Pure: { scenario: [ids], labels: [ids] } for the view. Scenario sources keep their order; label sources follow,
 * de-duplicated against the scenario list; unknown ids are dropped. */
export function sourcesForView(def, labelDefs) {
  const scenario = []
  for (const id of def?.sources ?? []) if (SOURCES[id] && !scenario.includes(id)) scenario.push(id)
  const labels = []
  for (const d of labelDefs ?? []) for (const id of d?.sources ?? []) if (SOURCES[id] && !scenario.includes(id) && !labels.includes(id)) labels.push(id)
  return { scenario, labels }
}

/** All Appendix A ids sorted alphabetically by citation text. */
export const alphabeticalSources = () => Object.keys(SOURCES).sort((a, b) => SOURCES[a].cite.localeCompare(SOURCES[b].cite, 'en', { sensitivity: 'base' }) || (a < b ? -1 : 1))

function entry(id) {
  const s = SOURCES[id]
  const v = verificationOf(id)
  return h(
    'li',
    { class: 'ref', dataset: { sourceId: id }, attrs: { tabindex: -1 } },
    s.url
      ? h('a', { class: 'ref-cite', text: s.cite, attrs: { href: s.url, target: '_blank', rel: 'noopener noreferrer' } })
      : h('span', { class: 'ref-cite', text: s.cite }),
    ' ',
    h('span', { class: `ref-tag ref-${v}`, text: VERIFIED_TEXT[v] ?? s.verified, attrs: { title: `Appendix A: ${s.verified}` } }),
    s.kind && s.kind !== 'paper' ? h('span', { class: 'ref-kind', text: s.kind }) : null,
  )
}

export function createReferences(ctx, { labels, dialogs }) {
  const panel = byId('refs-panel')
  const viewList = byId('refs-view')
  const labelList = byId('refs-labels')
  const labelHead = byId('refs-labels-head')
  const allList = byId('refs-all')
  const note = byId('refs-note')
  let def = null
  let built = false

  note.textContent = SOURCES_NOTE

  function renderView() {
    const ids = new Set([...(labels.api.highlights?.() ?? []), labels.selected].filter(Boolean))
    const defs = [...ids].map((id) => labels.api.get(id)).filter(Boolean)
    const { scenario, labels: lab } = sourcesForView(def, defs)
    clear(viewList)
    for (const id of scenario) viewList.append(entry(id))
    if (!scenario.length) viewList.append(h('li', { class: 'ref empty', text: 'This view cites no sources.' }))
    clear(labelList)
    for (const id of lab) labelList.append(entry(id))
    labelHead.hidden = labelList.hidden = lab.length === 0
  }

  function renderAll() {
    if (built) return
    built = true
    for (const id of alphabeticalSources()) allList.append(entry(id))
  }

  ctx.bus.on(EVENTS.SCENARIO_CHANGED, (p) => {
    def = p.def
    if (!panel.hidden) renderView()
  })
  ctx.bus.on(EVENTS.STATE_CHANGED, ({ dirty }) => {
    if (!panel.hidden && (!dirty || dirty.highlights)) renderView()
  })
  ctx.bus.on(EVENTS.LABEL_SELECT, () => {
    if (!panel.hidden) queueMicrotask(renderView)
  })

  function open(id = null) {
    renderView()
    renderAll()
    const entry = id && SOURCES[id] ? panel.querySelector(`[data-source-id="${id}"]`) : null
    dialogs.open(panel, entry)
    if (entry) entry.scrollIntoView({ block: 'center' })
    else panel.querySelector('.dialog-body').scrollTop = 0
  }
  return { open, close: () => dialogs.close(panel), renderView }
}
