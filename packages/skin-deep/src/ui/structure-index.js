// src/ui/structure-index.js — WP5. The structure index (#structure-index, render-tech §6.4): every registered label,
// grouped by tissue, with a filter box and full keyboard navigation (Up / Down / Home / End move, Enter flies to the
// structure and opens its info card, Escape closes). Activating an entry announces its one-sentence description.

import { EVENTS } from '../core/contract.js'
import { LABEL_GROUPS } from '../data/labels.js'
import { h, byId, clear } from './dom.js'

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

  function render() {
    stale = false
    clear(list)
    const q = filter.value.trim().toLowerCase()
    const defs = labels.entries().filter((d) => d.kind !== '-' && d.anchor !== null && d.anchor !== undefined)
    for (const g of LABEL_GROUPS) {
      const ds = defs.filter((d) => (d.group ?? 'scenario') === g.id)
      if (!ds.length) continue
      const ul = h('ul', { class: 'index-group', attrs: { role: 'list' } })
      let shown = 0
      for (const d of ds) {
        const match = !q || d.text.toLowerCase().includes(q) || (d.description ?? '').toLowerCase().includes(q)
        const b = h(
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
        if (match) shown++
        ul.append(h('li', { hidden: !match }, b))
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
    if (d.kind === 'interior' && !ctx.display?.glass && !ctx.display?.microtome) ctx.bus.emit(EVENTS.SETTING_SET, { key: 'glass', value: true })
    ctx.bus.emit(EVENTS.FOCUS_REQUEST, { labelId: id })
    announce?.(`${d.text}. ${d.description}`)
    if (window.matchMedia?.('(max-width: 899px)').matches) dialogs.close(panel)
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
