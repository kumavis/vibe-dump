// src/ui/zones-overlay.js — WP5 (QC UX-7). Which part of the block is which condition, drawn ON the model: a dashed
// outline of each named zone on the skin top and a short tick down each visible cut face where a zone border crosses
// its rim, in the info card's legend colours (#zone-overlay, an SVG over the canvas: overlay lines, never tissue
// colour), plus a small orientation compass ("wrist <-> elbow", "thumb <-> little finger") along the block's base.
// The zone borders are the 0.5 contours of the same feathered masks the tissue uses (core/zones.js zoneWeight),
// traced by marching squares on the 10 mm footprint. `zoneActive` (shared with the info-card legend) hides zones
// that do not differ from the surrounding skin yet (a scar band before there is a scar).

import { Vector3 } from 'three'
import { zoneWeight } from '../core/zones.js'
import { byId } from './dom.js'
import { visibleRect } from './viewrect.js'

const SVG_NS = 'http://www.w3.org/2000/svg'
const GRID = 80 // marching-squares cells per side (0.125 mm)
const DRAWN_KINDS = new Set(['half', 'disc', 'ring', 'band', 'blob'])
const LIFT_MM = 0.004 // the outline sits on the skin top
const TICK_DEPTH_MM = 1.3 // rim ticks run down through epidermis and dermis (1.275 mm)
const MIN_H = 1.2 // hidden below this visible height (cell-scale views)

/** Does a zone differ (in a number, outside hair and the elevation-share leaves) from Z0 and from every zone authored
 * before it (masked zones copy their parent's fields, WP8-7: a scar band first carries the wound margin's
 * inflammation)? (pure) `others` = the zones before it, Z0 first. */
export function zoneActive(zone, others) {
  const list = Array.isArray(others) ? others : others ? [others] : []
  if (!zone || !list.length) return true
  return list.every((o) => differs(zone.fields, o.fields, ''))
}
const SKIP = new Set(['hair', 'surface.elevDermal', 'surface.elevBlister'])
function differs(a, b, path) {
  if (SKIP.has(path)) return false
  if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) > 1e-6 * Math.max(1, Math.abs(a), Math.abs(b))
  if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a)) {
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (differs(a[k], b[k], path ? `${path}.${k}` : k)) return true
  }
  return false // enums, flags and lists alone do not make a zone visible (a 'hypopigment' kind with no pigment change)
}

/** Named zones drawn on the model / listed in the legend: not Z0, labelled, and active now. */
export function namedZones(state) {
  const zs = state?.zones ?? []
  return zs.filter((z, i) => i > 0 && z.id !== 'Z0' && z.label && zoneActive(z, zs.slice(0, i)))
}

/** 0.5 contour of f over [-5, 5]^2 as polylines [[x, y], ...] (marching squares, segments chained). (pure) */
export function contour(f, n = GRID) {
  const step = 10 / n
  const v = new Float32Array((n + 1) * (n + 1))
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) v[j * (n + 1) + i] = f(-5 + i * step, -5 + j * step) - 0.5
  const pt = new Map() // edge key -> [x, y]
  const edge = (i0, j0, i1, j1) => {
    const key = i0 < i1 || (i0 === i1 && j0 < j1) ? `${i0},${j0},${i1},${j1}` : `${i1},${j1},${i0},${j0}`
    let p = pt.get(key)
    if (!p) {
      const a = v[j0 * (n + 1) + i0]
      const b = v[j1 * (n + 1) + i1]
      const t = a === b ? 0.5 : a / (a - b)
      p = [-5 + (i0 + (i1 - i0) * t) * step, -5 + (j0 + (j1 - j0) * t) * step, key]
      pt.set(key, p)
    }
    return p
  }
  const segs = []
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const c = [v[j * (n + 1) + i], v[j * (n + 1) + i + 1], v[(j + 1) * (n + 1) + i + 1], v[(j + 1) * (n + 1) + i]]
      const idx = (c[0] > 0 ? 1 : 0) | (c[1] > 0 ? 2 : 0) | (c[2] > 0 ? 4 : 0) | (c[3] > 0 ? 8 : 0)
      if (idx === 0 || idx === 15) continue
      const e = [edge(i, j, i + 1, j), edge(i + 1, j, i + 1, j + 1), edge(i, j + 1, i + 1, j + 1), edge(i, j, i, j + 1)] // bottom, right, top, left
      const S = {
        1: [[3, 0]], 2: [[0, 1]], 3: [[3, 1]], 4: [[1, 2]], 5: [[3, 0], [1, 2]], 6: [[0, 2]], 7: [[3, 2]],
        8: [[2, 3]], 9: [[2, 0]], 10: [[0, 1], [2, 3]], 11: [[2, 1]], 12: [[1, 3]], 13: [[1, 0]], 14: [[0, 3]],
      }[idx]
      for (const [a, b] of S) segs.push([e[a], e[b]])
    }
  }
  // chain segments that share an edge point into polylines
  const by = new Map()
  for (const s of segs) for (const p of s) by.set(p[2], (by.get(p[2]) ?? []).concat([s]))
  const used = new Set()
  const lines = []
  for (const s of segs) {
    if (used.has(s)) continue
    used.add(s)
    const line = [s[0], s[1]]
    for (const dir of [1, -1]) {
      for (;;) {
        const end = dir > 0 ? line[line.length - 1] : line[0]
        const next = (by.get(end[2]) ?? []).find((q) => !used.has(q))
        if (!next) break
        used.add(next)
        const other = next[0][2] === end[2] ? next[1] : next[0]
        if (dir > 0) line.push(other)
        else line.unshift(other)
      }
    }
    lines.push(line.map((p) => [p[0], p[1]]))
  }
  return lines
}

export function createZoneOverlay(ctx) {
  const svg = byId('zone-overlay')
  if (!svg) return { update() {}, markDirty() {} }
  const tmp = new Vector3()
  const camPos = new Vector3()
  let key = ''
  let traced = [] // [{ id, lines: [[[x, y, z], ...]], ticks: [] }]
  let lastTrace = 0
  let dirty = true
  let stateDirty = true

  function el(name, attrs) {
    const e = document.createElementNS(SVG_NS, name)
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v)
    return e
  }

  function retrace(state) {
    const zones = namedZones(state).filter((z) => DRAWN_KINDS.has(z.mask?.kind))
    const k = zones.map((z) => `${z.id}:${JSON.stringify(z.mask)}:${z.feather ?? 0}`).join('|')
    const now = performance.now()
    if (k === key && !stateDirty) return
    // a growing ring re-traces at most ~7 times a second while playing
    if (k !== key && now - lastTrace < 150 && !ctx.frozen && key) {
      setTimeout(() => (dirty = true), 160)
      return
    }
    stateDirty = false
    lastTrace = now
    const zTop = (x, y) => ctx.solid?.zTop?.(x, y) ?? 0
    if (k !== key) {
      key = k
      traced = zones.map((z) => ({ id: z.id, zone: z, lines2: contour((x, y) => zoneWeight(z, x, y, state.wound)) }))
    }
    for (const t of traced) t.lines = t.lines2.map((l) => l.map(([x, y]) => [x, y, zTop(x, y) + LIFT_MM]))
  }

  function project(p, cam, r) {
    tmp.set(p[0], p[1], p[2]).project(cam)
    if (tmp.z > 1 || tmp.z < -1) return null
    return [r.x + ((tmp.x + 1) / 2) * r.w, r.y + ((1 - tmp.y) / 2) * r.h]
  }

  function draw() {
    dirty = false
    while (svg.firstChild) svg.firstChild.remove()
    const vp = ctx.viewports?.main
    const state = ctx.state
    if (!vp || !state || !(vp.H >= MIN_H)) return
    retrace(state)
    if (!traced.length) return
    const cam = vp.camera
    cam.updateMatrixWorld()
    camPos.setFromMatrixPosition(cam.matrixWorld)
    const r = vp.rect
    const host = ctx.host?.getBoundingClientRect?.()
    const base = svg.getBoundingClientRect()
    const off = host ? [host.left - base.left, host.top - base.top] : [0, 0]
    const mt = ctx.display?.microtome ?? null
    const kept = (p) => !mt || !(mt.pos > -5) || (mt.axis === 'y' ? p[1] >= mt.pos : p[0] >= mt.pos)
    const zTop = (x, y) => ctx.solid?.zTop?.(x, y) ?? 0
    const above = camPos.z > zTop(Math.max(-5, Math.min(5, camPos.x)), Math.max(-5, Math.min(5, camPos.y)))
    const frag = el('g', {})
    const paths = []
    // outlines on the skin top (only when the top is in view from above)
    if (above) {
      for (const t of traced) {
        let d = ''
        for (const line of t.lines) {
          let pen = false
          for (const p of line) {
            const s = kept(p) ? project(p, cam, r) : null
            if (!s) {
              pen = false
              continue
            }
            d += `${pen ? 'L' : 'M'}${(s[0] + off[0]).toFixed(1)} ${(s[1] + off[1]).toFixed(1)}`
            pen = true
          }
        }
        if (d) paths.push([t.id, d])
      }
    }
    for (const [, d] of paths) frag.append(el('path', { class: 'zo-halo', d }))
    for (const [id, d] of paths) frag.append(el('path', { class: `zo ${id}`, d }))
    // ticks down the visible cut faces where a zone border crosses their top rim
    const faces = [
      { k: 0, c: -5, n: [-1, 0] }, { k: 0, c: 5, n: [1, 0] }, { k: 1, c: -5, n: [0, -1] }, { k: 1, c: 5, n: [0, 1] },
    ]
    if (mt && mt.pos > -5 && mt.pos < 5) {
      const k = mt.axis === 'y' ? 1 : 0
      const f = faces.find((x) => x.k === k && x.c === -5)
      f.c = mt.pos
    }
    for (const f of faces) {
      const facing = (camPos.x - (f.k === 0 ? f.c : 0)) * f.n[0] + (camPos.y - (f.k === 1 ? f.c : 0)) * f.n[1] > 0
      if (!facing) continue
      const lo = mt && mt.pos > -5 && mt.axis !== (f.k === 0 ? 'x' : 'y') ? Math.max(-5, mt.pos) : -5
      for (const t of traced) {
        const N = 200
        let prev = null
        for (let i = 0; i <= N; i++) {
          const u = lo + ((5 - lo) * i) / N
          const x = f.k === 0 ? f.c : u
          const y = f.k === 1 ? f.c : u
          const w = zoneWeight(t.zone, x, y, state.wound) - 0.5
          if (prev !== null && (prev >= 0) !== (w >= 0)) { // (a sample exactly on the border counts once)
            const zt = zTop(x, y)
            const a = project([x, y, zt], cam, r)
            const b = project([x, y, zt - TICK_DEPTH_MM], cam, r)
            if (a && b) {
              const attrs = { x1: (a[0] + off[0]).toFixed(1), y1: (a[1] + off[1]).toFixed(1), x2: (b[0] + off[0]).toFixed(1), y2: (b[1] + off[1]).toFixed(1) }
              frag.append(el('line', { ...attrs, class: 'zo-halo' }), el('line', { ...attrs, class: `zt ${t.id}` }))
            }
          }
          prev = w
        }
      }
    }
    // orientation compass along the base of the visible faces (§ zonePlace: -x wrist, +x elbow, -y thumb, +y little
    // finger); when the base is out of view, at the lowest depth of the face that is on screen above the timeline
    // (both ends inside the canvas area the panels leave free and off the magnifier inset)
    const free = visibleRect({ narrow: matchMedia('(max-width: 899px)').matches }) ?? { x0: 0, y0: 50, x1: r.w, y1: r.h - 80 }
    const mag = byId('magnifier')
    const mr = mag && !mag.hidden ? mag.getBoundingClientRect() : null
    const hostR = ctx.host?.getBoundingClientRect?.()
    const inView = (p) => {
      if (!p || !(p[0] > free.x0 + 30 && p[0] < free.x1 - 30 && p[1] > free.y0 + 10 && p[1] < free.y1 - 24)) return false
      if (!mr || !hostR) return true
      const x = p[0] + hostR.left
      const y = p[1] + hostR.top
      return !(x > mr.left - 40 && x < mr.right + 40 && y > mr.top - 20 && y < mr.bottom + 20)
    }
    const along = (f, a, b, la, lb) => {
      const facing = (camPos.x - (f.k === 0 ? f.c : 0)) * f.n[0] + (camPos.y - (f.k === 1 ? f.c : 0)) * f.n[1] > 0
      if (!facing) return
      let pa = null
      let pb = null
      search: for (const zBase of [-9.6, -8, -6.5, -5, -3.8, -2.6]) {
        for (const span of [1, 0.6, 0.35]) {
          const P = (u) => (f.k === 0 ? [f.c, u * span, zBase] : [u * span, f.c, zBase])
          pa = project(P(a), cam, r)
          pb = project(P(b), cam, r)
          if (inView(pa) && inView(pb)) break search
          pa = pb = null
        }
      }
      if (!pa || !pb) return
      const A = [pa[0] + off[0], pa[1] + off[1]]
      const B = [pb[0] + off[0], pb[1] + off[1]]
      const len = Math.hypot(B[0] - A[0], B[1] - A[1])
      if (len < 90) return
      const ux = (B[0] - A[0]) / len
      const uy = (B[1] - A[1]) / len
      const ang = (Math.atan2(uy, ux) * 180) / Math.PI
      const flip = Math.abs(ang) > 90
      const g = el('g', { class: 'compass' })
      g.append(el('line', { class: 'compass-line', x1: A[0].toFixed(1), y1: A[1].toFixed(1), x2: B[0].toFixed(1), y2: B[1].toFixed(1) }))
      for (const [P0, dirx, diry] of [[A, -ux, -uy], [B, ux, uy]]) {
        const hx = P0[0]
        const hy = P0[1]
        const nx = -diry
        const ny = dirx
        g.append(el('path', { class: 'compass-line', d: `M${(hx - dirx * 6 + nx * 4).toFixed(1)} ${(hy - diry * 6 + ny * 4).toFixed(1)}L${hx.toFixed(1)} ${hy.toFixed(1)}L${(hx - dirx * 6 - nx * 4).toFixed(1)} ${(hy - diry * 6 - ny * 4).toFixed(1)}`, fill: 'none' }))
      }
      const rot = flip ? ang + 180 : ang
      // each name sits just beyond its own arrowhead, reading outward, so short compasses never overlap their names
      for (const [P0, sgn, text] of [[A, -1, la], [B, 1, lb]]) {
        const m = [P0[0] + sgn * ux * 6, P0[1] + sgn * uy * 6]
        const anchor = (sgn > 0) !== flip ? 'start' : 'end'
        const t = el('text', { class: 'compass-text', x: m[0].toFixed(1), y: (m[1] + 4).toFixed(1), 'text-anchor': anchor, transform: `rotate(${rot.toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)})` })
        t.textContent = text
        g.append(t)
      }
      frag.append(g)
    }
    along(faces[2], -4.6, 4.6, 'wrist', 'elbow')
    along(faces[3], -4.6, 4.6, 'wrist', 'elbow')
    along(faces[0], -4.6, 4.6, 'thumb', 'little finger')
    along(faces[1], -4.6, 4.6, 'thumb', 'little finger')
    // never over the magnifier inset (its picture is the same canvas; the frame's interior is transparent)
    if (mr) {
      const b = mr
      const W = base.width
      const Hh = base.height
      const x = b.left - base.left
      const y = b.top - base.top
      const defs = el('defs', {})
      const cp = el('clipPath', { id: 'zo-clip' })
      cp.append(el('path', { 'clip-rule': 'evenodd', d: `M0 0H${W.toFixed(0)}V${Hh.toFixed(0)}H0Z M${x.toFixed(1)} ${y.toFixed(1)}h${b.width.toFixed(1)}v${b.height.toFixed(1)}h${(-b.width).toFixed(1)}Z` }))
      defs.append(cp)
      svg.append(defs)
      frag.setAttribute('clip-path', 'url(#zo-clip)')
    }
    svg.append(frag)
  }

  return {
    update() {
      if (dirty) draw()
    },
    markDirty(state = false) {
      dirty = true
      if (state) stateDirty = true
    },
  }
}
