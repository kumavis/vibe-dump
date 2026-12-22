// src/ui/structure-index.js — WP5. The structure index (#structure-index, render-tech §6.4): every registered label,
// grouped by tissue, with a filter box and full keyboard navigation (Up / Down / Home / End move, Enter flies to the
// structure and opens its info card, Escape closes). Activating an entry announces its one-sentence description.

import { EVENTS } from '../core/contract.js'
import { LABEL_GROUPS } from '../data/labels.js'
import { h, byId, clear } from './dom.js'

const groupIndex = (d) => {
  const i = LABEL_GROUPS.findIndex((g) => g.id === (d.group ?? 'scenario'))
  return i < 0 ? LABEL_GROUPS.length : i
}

/** Search rank of a label for query q (lower first): 0 name starts with q, 1 a word of the name starts with q, 2 name
 * contains q or the description does, 3 no match (pure). */
export function matchRank(d, q) {
  const name = String(d.text ?? '').toLowerCase()
  if (name.startsWith(q)) return 0
  if (name.split(/[\s\-(),]+/).some((w) => w.startsWith(q))) return 1
  if (name.includes(q)) return 2
  return String(d.description ?? '').toLowerCase().includes(q) ? 2.5 : 3
}

export function createStructureIndex(ctx, { labels, dialogs, announce }) {
  const panel = byId('structure-index')
  const list = byId('index-list')
  const filter = byId('index-filter')
  let stale = true

  labels.onChange(() => {
    stale = true
    if (!panel.hidden) render()
  })

  function items() {
    return [...list.querySelectorAll('button.index-item:not([hidden])')]
  }

  function item(d, match) {
    return h(
      'button',
      {
        class: 'index-item',
        attrs: { type: 'button', tabindex: '-1' },
        dataset: { labelId: d.id },
        hidden: !match,
        on: { click: () => activate(d.id) },
      },
      h('span', { class: 'index-name', text: d.text }),
      h('span', { class: 'index-band', text: d.band }),
    )
  }

  function render() {
    stale = false
    clear(list)
    const q = filter.value.trim().toLowerCase()
    const defs = labels.entries().filter((d) => d.kind !== '-' && d.anchor !== null && d.anchor !== undefined)
    if (q) {
      // QC UX-19: a search is one ranked list: names starting with the query (or a word of the name starting with
      // it), then names containing it, then description matches; Enter takes the first
      const ranked = defs
        .map((d, i) => ({ d, i, r: matchRank(d, q) }))
        .filter((x) => x.r < 3)
        .sort((a, b) => a.r - b.r || groupIndex(a.d) - groupIndex(b.d) || a.i - b.i)
      if (ranked.length) {
        const ul = h('ul', { class: 'index-group', attrs: { role: 'list' } })
        for (const { d } of ranked) ul.append(h('li', {}, item(d, true)))
        list.append(h('h3', { class: 'index-head', text: `Matches for \u201c${filter.value.trim()}\u201d` }), ul)
      }
      const first = items()[0]
      if (first) first.tabIndex = 0
      return
    }
    for (const g of LABEL_GROUPS) {
      const ds = defs.filter((d) => (d.group ?? 'scenario') === g.id)
      if (!ds.length) continue
      const ul = h('ul', { class: 'index-group', attrs: { role: 'list' } })
      let shown = 0
      for (const d of ds) {
        shown++
        ul.append(h('li', {}, item(d, true)))
      }
      if (shown) list.append(h('h3', { class: 'index-head', text: g.name }), ul)
    }
    const first = items()[0]
    if (first) first.tabIndex = 0
  }

  function activate(id) {
    const d = labels.api.get(id)
    if (!d) return
    labels.setExploring(true)
    ctx.bus.emit(EVENTS.LABEL_SELECT, { id })
    // the chip-click flight (glass for interior structures, the free part of the canvas, a cell's layer when its
    // bricks are not live yet)
    if (labels.focus) labels.focus(id)
    else {
      if (d.kind === 'interior' && !ctx.display?.glass && !ctx.display?.microtome) ctx.bus.emit(EVENTS.SETTING_SET, { key: 'glass', value: true })
      ctx.bus.emit(EVENTS.FOCUS_REQUEST, { labelId: id })
    }
    announce?.(`${d.text}. ${d.description}`)
    // QC UX-19: close after a choice on every screen, so the card and the flight to the structure are visible
    dialogs.close(panel)
  }

  list.addEventListener('keydown', (e) => {
    const all = items()
    const i = all.indexOf(document.activeElement)
    let j = -1
    if (e.key === 'ArrowDown') j = Math.min(all.length - 1, i + 1)
    else if (e.key === 'ArrowUp') j = Math.max(0, i - 1)
    else if (e.key === 'Home') j = 0
    else if (e.key === 'End') j = all.length - 1
    if (j < 0) return
    e.preventDefault()
    for (const b of all) b.tabIndex = -1
    all[j].tabIndex = 0
    all[j].focus()
  })
  filter.addEventListener('input', () => render())
  filter.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      items()[0]?.focus()
    } else if (e.key === 'Enter') {
      const first = items()[0]
      if (first) activate(first.dataset.labelId)
    }
  })

  function open() {
    if (filter.value) {
      filter.value = ''
      stale = true
    }
    if (stale) render()
    dialogs.open(panel, filter)
  }
  return { open, close: () => dialogs.close(panel), render }
}
