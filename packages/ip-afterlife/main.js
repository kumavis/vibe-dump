import { asOf, chapters } from './chapters.js'
import { layout, place, ribbon } from './sankey.js'

const SVG = 'http://www.w3.org/2000/svg'
const el = (name, attrs = {}, ...kids) => {
  const node = document.createElement(name)
  for (const [k, v] of Object.entries(attrs)) {
    if (k.startsWith('on')) node.addEventListener(k.slice(2), v)
    else if (v != null && v !== false) node.setAttribute(k, v === true ? '' : v)
  }
  node.append(...kids)
  return node
}
const svg = (name, attrs = {}, ...kids) => {
  const node = document.createElementNS(SVG, name)
  for (const [k, v] of Object.entries(attrs)) if (v != null) node.setAttribute(k, v)
  node.append(...kids)
  return node
}
const month = new Intl.DateTimeFormat('en', { month: 'short', year: 'numeric', timeZone: 'UTC' })
const day = new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
const when = (d) => (!d ? 'not in the log' : d[0] === d[1] ? day.format(new Date(d[0]))
  : month.format(new Date(d[0])) === month.format(new Date(d[1])) ? month.format(new Date(d[0]))
  : `${month.format(new Date(d[0]))} to ${month.format(new Date(d[1]))}`)
const plain = new Intl.NumberFormat('en')
const amount = (v, unit) => (unit === 'C$' ? `C$${plain.format(v)}` : unit === 'AS' ? (v === 1 ? '' : `${v} numbers`) : plain.format(v))
const short = (v, unit) => (unit || v < 1e6 ? amount(v, unit) : `${(v / 1e6).toFixed(1)}M`)
const noun = (v, unit) => (unit === 'C$' ? '' : unit === 'AS' ? '' : v === 1 ? ' address' : ' addresses')

const tip = document.getElementById('tip')
let tipAtFocus = null // puts the tip back beside the node that has keyboard focus
const canHover = matchMedia('(hover: hover)')
function showTip(content, x, y) {
  tip.replaceChildren(...content)
  tip.hidden = false
  const box = tip.getBoundingClientRect(), pad = 12
  const left = x + 16 + box.width + pad > innerWidth ? x - 16 - box.width : x + 16
  tip.style.left = `${Math.max(pad, Math.min(left, innerWidth - box.width - pad))}px`
  tip.style.top = `${Math.max(pad, Math.min(y + 14, innerHeight - box.height - pad))}px`
}
const hideTip = () => { tip.hidden = true }

// [[Holder]] or [[Holder|words]] lights up a node; [words](url) is a link.
function prose(text, light) {
  const out = []
  let last = 0
  for (const m of text.matchAll(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]|\[([^\]]+)\]\((\S+?)\)(?=[\s.,;:]|$)/g)) {
    out.push(text.slice(last, m.index))
    out.push(m[1]
      ? el('button', { type: 'button', class: 'find', 'data-find': m[1], onclick: () => light(m[1]) }, m[2] ?? m[1])
      : el('a', { href: m[4] }, m[3]))
    last = m.index + m[0].length
  }
  return [...out, text.slice(last)]
}

function colour(ch, path) {
  if (path.h.some((h) => ch.spot.includes(h))) return 'spot'
  const end = path.h.at(-1)
  return end === 'Amazon' ? 'amazon' : end === 'Microsoft' ? 'microsoft' : 'rest'
}

function legend(ch) {
  const used = new Set(ch.paths.map((p) => colour(ch, p)))
  const names = { spot: ch.spotLabel, amazon: 'Ended up at Amazon', microsoft: 'Ended up at Microsoft', rest: 'Everything else' }
  return el('ul', { class: 'legend' }, ...Object.entries(names).filter(([k]) => used.has(k))
    .map(([k, label]) => el('li', {}, el('i', { class: k }), label)))
}

function table(ch) {
  const money = ch.unit === 'C$', as = ch.unit === 'AS'
  const heads = [money ? 'Amount' : as ? 'Number' : 'Addresses', 'Path', ...(money ? [] : ['Dates']), ...(money || as ? [] : ['Blocks'])]
  const rows = ch.paths.map((p) => el('tr', {},
    el('td', { class: 'num' }, as ? p.b[0] : amount(p.v, ch.unit)),
    el('td', {}, p.h.filter(Boolean).join(' → ')),
    ...(money ? [] : [el('td', {}, p.d.filter((_, i) => p.h[i] != null).map(when).join('; ') || 'none')]),
    ...(money || as ? [] : [el('td', { class: 'blocks' }, p.b.join(', ') + (p.n > p.b.length ? ` and ${plain.format(p.n - p.b.length)} more` : ''))])))
  return el('details', {}, el('summary', {}, 'Show as a table'),
    el('div', { class: 'tablewrap', tabindex: 0, role: 'region', 'aria-label': `${ch.title}, as a table` },
      el('table', {}, el('thead', {}, el('tr', {}, ...heads.map((h) => el('th', { scope: 'col' }, h)))), el('tbody', {}, ...rows))))
}

function pathTip(ch, p) {
  const size = `${amount(p.v, ch.unit)}${noun(p.v, ch.unit)}`
  const steps = []
  p.h.forEach((h, i) => {
    if (h == null) return
    const real = p.real?.[i]
    const names = real ? ` (${real.slice(0, 5).join(', ')}${real.length > 5 ? ` and ${real.length - 5} more` : ''})` : ''
    const before = i && p.h[i - 1] != null
    const known = before && !(ch.unit === 'C$' && !p.d[i - 1])
    steps.push(el('li', {}, el('b', {}, h), names, known ? el('span', {}, when(p.d[i - 1])) : ''))
  })
  const blocks = p.b.length && ch.unit !== 'AS' ? [el('p', { class: 'mono' }, p.b.slice(0, 4).join(', ') + (p.n > 4 ? ` and ${p.n - 4} more` : ''))] : []
  return [...(size ? [el('p', { class: 'size' }, size)] : []), el('ol', {}, ...steps), ...blocks]
}

function nodeTip(ch, n) {
  const sum = (rows) => rows.reduce((s, r) => s + r.path.v, 0)
  const stays = n.rows.filter((r) => r.stops.at(-1).node === n)
  const starts = n.rows.filter((r) => r.stops[0].node === n)
  const say = (v) => (ch.unit === 'AS' ? plain.format(v) : amount(v, ch.unit))
  const lines = [el('p', { class: 'size' }, n.name), el('p', {}, `${say(n.v)}${ch.unit === 'AS' ? (n.v === 1 ? ' AS number' : ' AS numbers') : noun(n.v, ch.unit)}`)]
  if (!ch.unit && stays.length && stays.length < n.rows.length) lines.push(el('p', {}, `${say(sum(stays))} had not moved on as of ${day.format(new Date(asOf))}`))
  if (!ch.unit && starts.length && starts.length < n.rows.length) lines.push(el('p', {}, `${say(sum(starts))} started here`))
  return lines
}

function labelText(name, size, attrs) {
  return svg('text', attrs, svg('tspan', {}, name), ...(size ? [svg('tspan', { class: 'v', dx: 6 }, size)] : []))
}

function build(ch) {
  const state = { even: !!ch.even, pin: null }
  const plot = el('div', { class: 'plot', tabindex: 0, role: 'group', 'aria-label': `Sankey diagram: ${ch.title}. A table with the same data follows.` })
  let view = null

  const light = (rows) => {
    const on = rows && new Set(rows)
    plot.classList.toggle('lit', !!on)
    view.rows.forEach((r) => r.g.classList.toggle('on', !!on?.has(r)))
    view.nodes.forEach((n) => n.g.classList.toggle('on', !!on && n.rows.some((r) => on.has(r))))
    section.querySelectorAll('.find').forEach((b) => b.setAttribute('aria-pressed', String(!!on && b.dataset.find === state.pin)))
  }
  const rowsFor = (name) => view.rows.filter((r) => r.path.h.includes(name))
  const restore = () => { hideTip(); light(state.pin ? (typeof state.pin === 'string' ? rowsFor(state.pin) : [view.rows[state.pin.row]]) : null) }
  const pin = (what) => {
    const same = typeof what === 'string' ? what === state.pin : state.pin?.row === what?.row
    state.pin = same ? null : what
    restore()
    return !same
  }
  const find = (name) => {
    if (!pin(name)) return
    const n = view.nodes.find((x) => x.name === name)
    plot.scrollTo({ left: n.x - plot.clientWidth / 2, behavior: 'smooth' })
    const box = n.g.getBoundingClientRect()
    if (box.top < 60 || box.bottom > innerHeight) scrollBy({ top: box.top - innerHeight / 2, behavior: 'smooth' })
  }

  const hover = (target, rows, content) => {
    target.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { light(rows); showTip(content(), e.clientX, e.clientY) } })
    target.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') restore() })
  }

  function draw() {
    const pad = getComputedStyle(plot)
    const room = Math.floor(plot.clientWidth - parseFloat(pad.paddingLeft) - parseFloat(pad.paddingRight))
    if (room <= 0) return
    const compact = room < 620
    view = layout(ch.paths, { even: state.even, body: ch.body ?? 400, top: ch.cols ? 34 : 12 })
    const probe = svg('svg', { class: 'probe', width: 0, height: 0, 'aria-hidden': 'true' })
    plot.append(probe)
    place(view, {
      room, heads: ch.cols, size: (n) => (ch.hideSize?.includes(n.column) ? '' : short(n.v, ch.unit)),
      measure: (name, size, kind) => {
        const text = kind === 'head' ? svg('text', { class: 'col' }, name) : labelText(name, size)
        probe.replaceChildren(kind === 'head' ? text : svg('g', { class: 'node' }, text))
        return text.getComputedTextLength() + (size ? 6 : 0)
      },
      minGap: compact ? 84 : 120, sideCap: compact ? 190 : 300, middleCap: compact ? 170 : 210,
      ...(compact && { tightGap: 60, tightCap: 150 }),
    })
    const { width } = view
    const root = svg('svg', { width, height: view.height, viewBox: `0 0 ${width} ${view.height}` })

    ch.cols?.forEach((label, c) => {
      const x = view.xs[c]
      root.append(svg('text', { class: 'col', x: c === 0 ? x + view.nodeWidth : x, y: 14, 'text-anchor': c === 0 ? 'end' : 'start' }, label))
    })
    const ribbons = svg('g'), marks = svg('g')
    // Biggest first, so thin ribbons are drawn on top and stay reachable.
    for (const r of [...view.rows].sort((a, b) => b.w - a.w)) {
      r.g = svg('g', { class: `path ${colour(ch, r.path)}` })
      r.stops.slice(1).forEach((s, i) => {
        const from = r.stops[i], faint = r.path.gap?.includes(s.column) || (from.node.name === 'Not in the log')
        const x0 = from.node.x + view.nodeWidth, x1 = s.node.x
        r.g.append(svg('path', { d: ribbon(x0, from.yOut, x1, s.yIn, r.w), class: faint ? 'faint' : null }))
        if (r.w < 14) r.g.append(svg('path', { d: ribbon(x0, from.yOut, x1, s.yIn, 14), class: 'hit' }))
      })
      hover(r.g, [r], () => pathTip(ch, r.path))
      r.g.addEventListener('click', (e) => { if (pin({ row: r.index })) showTip(pathTip(ch, r.path), e.clientX, e.clientY) })
      ribbons.append(r.g)
    }
    for (const n of view.nodes) {
      const label = labelText(n.label.name, n.label.size, { x: n.label.x, y: n.y + n.slot / 2, dy: '0.35em', 'text-anchor': n.label.anchor })
      const size = short(n.v, ch.unit)
      n.g = svg('g', { class: `node ${n.name === 'Amazon' ? 'amazon' : n.name === 'Microsoft' ? 'microsoft' : n.name === 'Not in the log' || n.name === 'No transfer on record' ? 'ghost' : ''}`, tabindex: 0, role: 'button', 'aria-label': `${n.name}, ${size || '1 AS number'}` },
        svg('rect', { class: 'grab', x: n.x - 6, y: n.y - 4, width: view.nodeWidth + 12, height: n.slot + 8 }),
        svg('rect', { class: 'bar', x: n.x, y: n.top, width: view.nodeWidth, height: Math.max(2, n.h), rx: Math.min(2, n.h / 2) }), label)
      hover(n.g, n.rows, () => nodeTip(ch, n))
      n.g.addEventListener('click', (e) => { if (pin(n.name) && !canHover.matches) showTip(nodeTip(ch, n), e.clientX, e.clientY) })
      n.g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pin(n.name) } })
      n.g.addEventListener('focus', () => {
        if (!n.g.matches(':focus-visible')) return
        light(n.rows); tipAtFocus = () => { const box = n.g.getBoundingClientRect(); showTip(nodeTip(ch, n), box.left, box.bottom) }
        tipAtFocus()
      })
      n.g.addEventListener('blur', () => { tipAtFocus = null; restore() })
      marks.append(n.g)
    }
    root.append(ribbons, marks)
    root.addEventListener('click', (e) => { if (e.target === root) { state.pin = null; restore() } })
    plot.replaceChildren(root)
    if (state.pin) restore()
  }

  const widths = ch.unit ? null : el('fieldset', { class: 'widths' }, el('legend', {}, 'Ribbon widths'),
    ...[[false, 'True to size'], [true, 'Evened out']].map(([value, label]) => el('label', {},
      el('input', { type: 'radio', name: `w-${ch.id}`, checked: state.even === value, onchange: () => { state.even = value; hideTip(); draw(); say() } }), label)))
  const scale = el('p', { class: 'scale' })
  const say = () => {
    scale.textContent = ch.unit === 'AS' ? 'Every ribbon is one AS number.' : ch.unit === 'C$' ? 'Ribbon width shows Canadian dollars.'
      : state.even ? 'Small blocks are drawn much wider than they should be, so you can see them. The numbers are exact.'
        : 'Ribbon width shows the number of addresses. The thinnest are drawn as hairlines so they don’t vanish.'
  }
  say()

  const section = el('section', { id: ch.id },
    el('h2', {}, ch.title),
    el('div', { class: 'text' }, ...ch.text.map((t) => el('p', {}, ...prose(t, find)))),
    el('figure', {}, el('div', { class: 'bar' }, legend(ch), ...(widths ? [widths] : [])), plot,
      el('figcaption', {}, scale, ...(ch.note ? [el('p', {}, ...prose(ch.note, find))] : []))),
    table(ch))

  let lastWidth = 0
  new ResizeObserver(() => {
    if (plot.clientWidth === lastWidth) return
    lastWidth = plot.clientWidth
    draw()
  }).observe(plot)
  return section
}

document.getElementById('asof').textContent = day.format(new Date(asOf))
const main = document.getElementById('main'), nav = document.getElementById('nav')
for (const ch of chapters) {
  nav.append(el('a', { href: `#${ch.id}` }, ch.nav))
  main.append(build(ch))
}
const spy = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (!e.isIntersecting) continue
    for (const a of nav.children) {
      const here = a.hash === `#${e.target.id}`
      if (here) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current')
      if (here) nav.scrollTo({ left: a.offsetLeft - nav.clientWidth / 2 + a.offsetWidth / 2, behavior: 'smooth' })
    }
  }
}, { rootMargin: '-30% 0px -65% 0px' })
for (const section of main.children) spy.observe(section)
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { tipAtFocus = null; hideTip() } })
// Tabbing to a node can scroll the page or the plot: the tip follows it then.
addEventListener('scroll', (e) => {
  if (e.target === nav) return
  if (tipAtFocus) tipAtFocus(); else hideTip()
}, { passive: true, capture: true })
if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView()
