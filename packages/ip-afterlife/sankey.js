// Path-based Sankey layout. No DOM, so it can be tested in Node.
//
// The input is a list of whole journeys, not a list of links. Every journey
// keeps one width from its first holder to its last, so a node's height is the
// sum of the journeys through it and nothing can leak between columns. That
// also means widths can be evened out without breaking the diagram.
//
// layout() decides everything vertical. place() then decides the columns and
// what each label may say, given a function that measures text.

export const EVEN_POWER = 0.35
export const HAIRLINE = 1.25

export function layout(paths, { top = 8, even = false, body = 380, slot = 17, gap = 9, nodeWidth = 11, passes = 40 } = {}) {
  const weight = (p) => (even ? p.v ** EVEN_POWER : p.v)
  const columns = Math.max(...paths.map((p) => p.h.length))
  const nodes = new Map()
  const rows = paths.map((path, index) => ({ path, index, stops: [] }))

  for (const row of rows) {
    row.path.h.forEach((name, column) => {
      if (name == null) return
      const id = `${column}|${name}`
      if (!nodes.has(id)) nodes.set(id, { id, name, column, rows: [], v: 0 })
      const node = nodes.get(id)
      node.rows.push(row)
      node.v += row.path.v
      row.stops.push({ node, column })
    })
  }

  const total = Array.from({ length: columns }, (_, c) => [...nodes.values()].filter((n) => n.column === c)
    .reduce((sum, n) => sum + n.rows.reduce((s, r) => s + weight(r.path), 0), 0))
  const scale = body / Math.max(...total)
  for (const row of rows) row.w = Math.max(HAIRLINE, weight(row.path) * scale)
  for (const node of nodes.values()) {
    node.h = node.rows.reduce((s, r) => s + r.w, 0)
    node.slot = Math.max(node.h, slot)
  }

  const byColumn = Array.from({ length: columns }, (_, c) => [...nodes.values()].filter((n) => n.column === c).sort((a, b) => b.v - a.v))
  const tall = (list) => list.reduce((s, n) => s + n.slot, 0) + gap * Math.max(0, list.length - 1)
  const height = Math.max(...byColumn.map(tall))

  // Start centred, then pull each node toward its neighbours and push overlaps apart.
  for (const list of byColumn) {
    let y = (height - tall(list)) / 2
    for (const n of list) { n.y = y; y += n.slot + gap }
  }
  const middle = (n) => n.y + n.slot / 2
  const byPosition = (list) => list.sort((a, b) => middle(a) - middle(b) || b.v - a.v)
  const settle = (list) => {
    let y = 0
    for (const n of list) { n.y = Math.max(n.y, y); y = n.y + n.slot + gap }
    let floor = height
    for (const n of [...list].reverse()) { n.y = Math.min(n.y, floor - n.slot); floor = n.y - gap }
  }
  const neighbour = (row, node, step) => {
    const at = row.stops.findIndex((s) => s.node === node)
    return row.stops[at + step]?.node
  }
  const pull = (list, step, sort) => {
    for (const n of list) {
      let sum = 0, weightSum = 0
      for (const r of n.rows) {
        const other = neighbour(r, n, step)
        if (other) { sum += middle(other) * r.w; weightSum += r.w }
      }
      if (weightSum) n.y = sum / weightSum - n.slot / 2
    }
    if (sort) byPosition(list)
    settle(list)
  }
  const relax = (sort) => {
    for (let i = 0; i < passes; i++) {
      for (let c = 1; c < columns; c++) pull(byColumn[c], -1, sort)
      for (let c = columns - 2; c >= 0; c--) pull(byColumn[c], 1, sort)
    }
    for (let c = 1; c < columns; c++) pull(byColumn[c], -1, sort)
  }
  relax(true)
  if (untangle(byColumn, neighbour)) relax(false)

  for (const n of nodes.values()) {
    n.y += top
    n.top = n.y + (n.slot - n.h) / 2
  }
  // Only once every node is in place: the order inside a node follows its neighbours.
  for (const n of nodes.values()) {
    const lay = (step, key) => {
      const order = [...n.rows].sort((a, b) => {
        const p = neighbour(a, n, step), q = neighbour(b, n, step)
        return (p ? middle(p) : 1e9) - (q ? middle(q) : 1e9) || a.index - b.index
      })
      let y = n.top
      for (const r of order) {
        r.stops.find((s) => s.node === n)[key] = y + r.w / 2
        y += r.w
      }
    }
    lay(-1, 'yIn')
    lay(1, 'yOut')
  }
  return { height: height + top * 2, columns, nodes: [...nodes.values()], rows, nodeWidth }
}

// Swap vertical neighbours for as long as that takes ribbon crossings away.
function untangle(byColumn, neighbour) {
  const rank = new Map()
  const number = (list) => list.forEach((n, i) => rank.set(n, i))
  byColumn.forEach(number)
  const crossings = (upper, lower) => {
    let sum = 0
    for (const step of [-1, 1]) {
      for (const a of upper.rows) {
        const p = neighbour(a, upper, step)
        if (!p) continue
        for (const b of lower.rows) {
          const q = neighbour(b, lower, step)
          if (q && p.column === q.column && rank.get(p) > rank.get(q)) sum += a.w * b.w
        }
      }
    }
    return sum
  }
  let any = false
  for (let round = 0, moved = true; moved && round < 50; round++) {
    moved = false
    for (const list of byColumn) {
      for (let i = 0; i + 1 < list.length; i++) {
        if (crossings(list[i + 1], list[i]) < crossings(list[i], list[i + 1]) - 1e-6) {
          [list[i], list[i + 1]] = [list[i + 1], list[i]]
          number(list)
          moved = any = true
        }
      }
    }
  }
  return any
}

const LABEL_GAP = 8 // between a bar and its own label, and before the next bar
const EDGE = 6 // room for the focus ring at the sides of the drawing
const LABEL_HALF = 9

// Sets n.x and n.label ({ name, size, x, anchor }) on every node, plus
// view.width and view.xs. `size(n)` is the number to show, '' for none;
// `measure(name, size, kind)` returns the drawn width of a label or heading.
export function place(view, { room, measure, size, heads = [], minGap, sideCap, middleCap, tightGap = minGap, tightCap = sideCap }) {
  const { nodes, columns, nodeWidth } = view
  const last = columns - 1
  const middle = (n) => n.y + n.slot / 2
  for (const n of nodes) {
    n.size = size(n)
    n.nameWidth = measure(n.name, '')
    n.fullWidth = n.size ? measure(n.name, n.size) : n.nameWidth
    // The nearest node to the right that a label at this height would run into.
    n.block = n.column === 0 ? null : nodes
      .filter((o) => o.column > n.column && o.y < middle(n) + LABEL_HALF + 1 && o.y + o.slot > middle(n) - LABEL_HALF - 1)
      .reduce((a, b) => (!a || b.column < a.column ? b : a), null)
  }
  const headWidth = (c) => (heads[c] ? measure(heads[c], '', 'head') : 0)

  const needs = (key, minGap, sideCap) => {
    const widest = (c) => Math.max(0, ...nodes.filter((n) => n.column === c).map((n) => n[key]))
    const side = (c) => Math.max(EDGE, widest(c) && Math.min(sideCap, widest(c)) + LABEL_GAP + EDGE, headWidth(c) + EDGE - nodeWidth)
    const left = side(0), right = last ? side(last) : EDGE
    const gaps = Array.from({ length: last }, (_, c) => Math.max(minGap, c ? headWidth(c) + 14 : 0))
    const spans = nodes.filter((n) => n.column > 0 && n.column < last).map((n) => {
      const text = LABEL_GAP + Math.min(middleCap, n[key])
      return n.block ? [n.column, n.block.column, nodeWidth + text + LABEL_GAP] : [n.column, last, text + EDGE - right]
    }).sort((a, b) => a[1] - a[0] - (b[1] - b[0]))
    for (const [from, to, need] of spans) {
      const short = need - gaps.slice(from, to).reduce((s, g) => s + g, 0)
      if (short > 0) for (let c = from; c < to; c++) gaps[c] += short / (to - from)
    }
    return { left, right, gaps, width: left + right + nodeWidth + gaps.reduce((s, g) => s + g, 0) }
  }

  // Room for every number if the page has it, else for the names, else for the
  // names with columns closer and the longest side labels cut. In between two
  // of those, a share of the difference. Too narrow for all three: scroll.
  const full = needs('fullWidth', minGap, sideCap), names = needs('nameWidth', minGap, sideCap)
  const steps = [full, names, needs('nameWidth', tightGap, tightCap)]
  const at = steps.findIndex((s) => s.width <= room)
  const mix = (a, b) => {
    const share = (room - a.width) / (b.width - a.width)
    const between = (p, q) => p + (q - p) * share
    return { left: between(a.left, b.left), right: between(a.right, b.right), gaps: a.gaps.map((g, c) => between(g, b.gaps[c])) }
  }
  const { left, right, gaps } = at < 0 ? { left: full.left, right: full.right, gaps: names.gaps }
    : at === 0 ? full : mix(steps[at], steps[at - 1])

  // Hand out what is left over so the columns end up as even as they can be.
  let spare = room - left - right - nodeWidth - gaps.reduce((s, g) => s + g, 0)
  if (spare > 0 && gaps.length) {
    const sorted = [...gaps].sort((a, b) => a - b)
    let level = 0
    for (let k = 1, sum = 0; k <= sorted.length; k++) {
      sum += sorted[k - 1]
      level = (sum + spare) / k
      if (k === sorted.length || level <= sorted[k]) break
    }
    gaps.forEach((g, c) => { gaps[c] = Math.max(g, level) })
  }
  view.xs = [left]
  for (const g of gaps) view.xs.push(view.xs.at(-1) + g)
  view.width = Math.max(room, Math.ceil(view.xs.at(-1) + nodeWidth + right))

  for (const n of nodes) {
    n.x = view.xs[n.column]
    const before = n.column === 0
    const x = before ? n.x - LABEL_GAP : n.x + nodeWidth + LABEL_GAP
    const space = 0.5 + (before ? x - EDGE : (n.block ? view.xs[n.block.column] - LABEL_GAP : view.width - EDGE) - x)
    n.label = { x, anchor: before ? 'end' : 'start', ...fit(n, space, measure) }
  }
  return view
}

// Name and number, else the name, else as much of the name as fits.
function fit(n, space, measure) {
  if (n.fullWidth <= space) return { name: n.name, size: n.size }
  if (n.nameWidth <= space) return { name: n.name, size: '' }
  const letters = [...n.name]
  let lo = 0, hi = letters.length - 1
  const cut = (k) => `${letters.slice(0, k).join('').trimEnd()}…`
  while (lo < hi) {
    const k = Math.ceil((lo + hi) / 2)
    if (measure(cut(k), '') <= space) lo = k; else hi = k - 1
  }
  return { name: lo ? cut(lo) : '', size: '' }
}

// One hop as a filled ribbon of constant vertical thickness.
export function ribbon(x0, y0, x1, y1, w) {
  const m = (x0 + x1) / 2, h = w / 2, f = (n) => n.toFixed(1)
  return `M${f(x0)},${f(y0 - h)}C${f(m)},${f(y0 - h)} ${f(m)},${f(y1 - h)} ${f(x1)},${f(y1 - h)}` +
    `L${f(x1)},${f(y1 + h)}C${f(m)},${f(y1 + h)} ${f(m)},${f(y0 + h)} ${f(x0)},${f(y0 + h)}Z`
}
