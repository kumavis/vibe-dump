// 3D ASCII kit: glyph props. Static props are cards baked into a toon prop
// group's space (K.prop) and gated by a show slot; live ones (puff, shimmer,
// tickets) rewrite a reserved range. All of a figure's prop cards are ONE
// instanced batch (K.props), its live cards another (K.live).
//
// card builders (return card lists, in whatever space you hand them to K.prop):
//   page(lines, { at, cw, ch, n, col, colOf(r, c, ch), fam, centred })   text, top-left at `at`
//   paper(w, h, { at, n, col, cell })     a sheet tiled from BLOCK cards
//   keyring(labels, { at, r, cols })      a ring 'o' with tags hanging off it
//   stamp(text, { at, col, size })        '[#]'-style stamp text
//   glow({ at, r, n, col, seed })         a lantern's soft ramp of '*' and '.'
//   lensCards({ at, r, col, handle })     the magnifier: a ring of '-', '=' handle, '//' glint
// live components (call before K.finish()):
//   fx(K, { cols })                 puff (ramp glyphs worn from '@' to '.') and
//                                   shimmer (a climbing ramp band), from set()
//   ticket(K, { node, bone, cap })  a '+---+' box of type in the toon's ticket group
//   prompt(K, { at, col, rootCol }) a steady '$ _' (or '# _') while set({ cursor })
//   lens(K, { bone, at, poses })    the magnifier, out for those poses or set({ lens })
//   tape(K, { bone, at, n, step, dir, col, text(o) })   a scrolling strip of type
//                                   (one per figure: uText), e.g. Tracy's tape
import * as THREE from 'three'
import { hash } from '../../rig.js'
import { poseOf } from '../../cast/common.js'
import { F, G, BLOCK, RAMP } from './atlas.js'
import { FAM } from './shader.js'

const V3 = (v) => (Array.isArray(v) ? v : [v.x, v.y, v.z])

export function page(lines, { at = [0, 0, 0], cw = 0.016, ch = 0.03, n = [0, 0, 1], col = '#fff8e8', colOf = null, fam = FAM.PAGE, centred = false, mirror = false } = {}) {
  const out = []
  const [x0, y0, z0] = V3(at)
  lines.forEach((line, r) => {
    const off = centred ? -(line.length - 1) / 2 : 0
    ;[...line].forEach((c, i) => {
      if (c === ' ') return
      const x = (off + i) * cw * (mirror ? -1 : 1)
      out.push({ p: [x0 + x, y0 - r * ch, z0], n, up: [0, 1, 0], col: colOf ? colOf(r, i, c) : col, fam, g: F(c), w: cw * 1.25, h: ch * 1.05, mode: 2 })
    })
  })
  return out
}
export function paper(w, h, { at = [0, 0, 0], n = [0, 0, 1], col = '#fbf3e0', cell = 0.045 } = {}) {
  const out = []
  const nx = Math.max(1, Math.round(w / cell))
  const ny = Math.max(1, Math.round(h / (cell * 1.4)))
  const [x0, y0, z0] = V3(at)
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++)
      out.push({ p: [x0 + (i - (nx - 1) / 2) * (w / nx), y0 + (j - (ny - 1) / 2) * (h / ny), z0], n, up: [0, 1, 0], col, fam: FAM.PAGE, g: BLOCK, w: (w / nx) * 1.25, h: (h / ny) * 1.25, mode: 2 })
  return out
}
export function keyring(labels, { at = [0, 0, 0], r = 0.035, cols = [] } = {}) {
  const [x, y, z] = V3(at)
  const out = [{ p: [x, y, z], col: '#e9b54a', fam: FAM.PAGE, g: F('o'), w: r * 2.2, h: r * 3.3 }]
  labels.forEach((s, i) => {
    const a = -0.9 + (i / Math.max(1, labels.length - 1)) * 1.8
    out.push({ p: [x + Math.sin(a) * r * 1.6, y - r * 1.2 - Math.cos(a) * r, z], col: cols[i] || '#fff1d2', fam: FAM.PAGE, g: F(s), w: r * 1.4, h: r * 2.1, roll: -a * 0.5 })
  })
  return out
}
export function stamp(text, { at = [0, 0, 0], col = '#ff4f7b', size = 0.05, n = [0, 0, 1] } = {}) {
  return page([text], { at, cw: size, ch: size * 1.5, n, col, centred: true })
}
export function glow({ at = [0, 0, 0], r = 0.12, n = 14, col = '#ffd98a', seed = 1 } = {}) {
  const [x, y, z] = V3(at)
  const out = []
  for (let i = 0; i < n; i++) {
    const a = hash(i * 3.1 + seed) * Math.PI * 2
    const d = r * Math.sqrt(hash(i * 5.7 + seed))
    out.push({ p: [x + Math.cos(a) * d, y + Math.sin(a) * d, z + (hash(i * 1.3) - 0.5) * r], col, fam: FAM.FX, g: F(d < r * 0.45 ? '*' : '.'), w: r * 0.5, h: r * 0.75 })
  }
  return out
}
export function lensCards({ at = [0, -0.47, 0.02], r = 0.075, col = '#e9b54a', handle = '#8a5a26', glint = '#fff8e8' } = {}) {
  const [cx, cy, cz] = V3(at)
  const out = []
  for (let j = 0; j < 18; j++) {
    const a = (j / 18) * Math.PI * 2
    out.push({ p: [cx + Math.cos(a) * r, cy + Math.sin(a) * r, cz], n: [0, 0, 1], up: [-Math.sin(a), Math.cos(a), 0], col, fam: FAM.PAGE, g: F('-'), w: 0.05, h: 0.06, mode: 1 })
  }
  for (let i = 0; i < 3; i++) out.push({ p: [cx, cy + r + 0.02 + i * 0.03, cz], n: [0, 0, 1], up: [0, 1, 0], col: handle, fam: FAM.PAGE, g: F('='), w: 0.045, h: 0.05, mode: 1, roll: Math.PI / 2 })
  out.push({ p: [cx - r * 0.4, cy + r * 0.4, cz + 0.004], col: glint, fam: FAM.PAGE, g: F('/'), w: 0.03, h: 0.045 })
  out.push({ p: [cx - r * 0.16, cy + r * 0.6, cz + 0.004], col: glint, fam: FAM.PAGE, g: F('/'), w: 0.022, h: 0.03 })
  return out
}

// ---------------------------------------------------------------- live components
export function fx(K, { cols = ['#e9b54a', '#fff1d2', '#ff4f7b', '#e9b54a', '#2fd0c6'] } = {}) {
  const NP = 40
  const L0 = K.reserveLive(NP)
  const C = cols.map((c) => new THREE.Color(c))
  K.frame((o, t) => {
    const live = K.live
    const fig = K.fig
    const k = fig.height / (fig.base || 1)
    const puff = o.puff ?? 0
    const shimmer = o.shimmer ?? 0
    if (puff > 0 && puff < 1) {
      const u = puff
      for (let i = 0; i < NP; i++) {
        const a = hash(i * 1.7 + 0.3) * Math.PI * 2
        const up = hash(i * 2.9 + 1.1) * 1.4 - 0.4
        const r = (0.15 + 0.85 * Math.pow(u, 0.6)) * (0.35 + hash(i * 5.3) * 0.5)
        const sz = k * 0.09 * (0.5 + hash(i * 3.7) * 0.8) * Math.pow(1 - u, 0.5) * Math.min(1, u * 8)
        const gi = Math.min(RAMP.length - 1, Math.floor(u * RAMP.length + hash(i * 6.1) * 2))
        live.put(L0 + i, { p: [Math.cos(a) * r * k * 0.7, k * 0.45 + up * r * k * 0.6 + u * k * 0.2, Math.sin(a) * r * k * 0.7], col: C[i % C.length], fam: FAM.FX, g: F(RAMP[gi]), w: sz * 0.7, h: sz })
      }
    } else if (shimmer > 0 && shimmer < 1) {
      const u = shimmer
      const step = Math.floor(t * 12)
      for (let i = 0; i < NP; i++) {
        const a = (i / NP) * Math.PI * 2 + hash(i) * 0.3
        const yy = u * 1.1 - 0.05 + (hash(i * 9.1) - 0.5) * 0.12
        if (!(yy > 0 && yy < 1.05)) {
          live.hide(L0 + i)
          continue
        }
        const gi = Math.floor(hash(i * 4.1 + step) * RAMP.length)
        live.put(L0 + i, { p: [Math.cos(a) * k * 0.22, yy * k, Math.sin(a) * k * 0.22], col: i % 3 ? C[4 % C.length] : C[1 % C.length], fam: FAM.FX, g: F(RAMP[gi]), w: k * 0.035, h: k * 0.05 })
      }
    } else for (let i = 0; i < NP; i++) live.hide(L0 + i)
  })
}

export function ticket(K, { node, bone, cap = 54, ink = '#fff8e8', border = '#e9b54a', err = '#ff4f7b' } = {}) {
  if (!node) return
  const slot = K.prop(node, bone, [], { when: (o) => !!o.ticket })
  const at = K.reserveProps(cap)
  let key = null
  let M = null
  let NM = null
  const p = new THREE.Vector3()
  const n = new THREE.Vector3()
  K.frame((o) => {
    if (!o.ticket) return
    if (!M) {
      const boneNode = K.nodes[K.B[bone]] || K.fig.rig
      M = new THREE.Matrix4().copy(boneNode.matrixWorld).invert().multiply(node.matrixWorld)
      NM = new THREE.Matrix3().getNormalMatrix(M)
    }
    const spec = typeof o.ticket === 'string' ? { text: o.ticket } : o.ticket
    const lines = String(spec.text).split('\n').map((s) => s.slice(0, 14))
    const k = lines.join('\n') + '|' + (spec.ink || '')
    if (k === key) return
    key = k
    const W = Math.max(...lines.map((l) => l.length)) + 2
    const rows = ['+' + '-'.repeat(W) + '+', ...lines.map((l) => '|' + l.padStart(Math.floor((W + l.length) / 2)).padEnd(W) + '|'), '+' + '-'.repeat(W) + '+']
    const cw = Math.min(0.03, 0.3 / (W + 2))
    const chh = cw * 1.6
    const tk = spec.ink || (String(spec.text).trim().startsWith('-') ? err : ink)
    const P = K.props
    const i0 = K.propStart + at
    let i = 0
    rows.forEach((line, r) =>
      [...line].forEach((ch, c) => {
        if (ch === ' ' || i >= cap) return
        const b = r === 0 || r === rows.length - 1 || c === 0 || c === line.length - 1
        p.set((c - (line.length - 1) / 2) * cw, ((rows.length - 1) / 2 - r) * chh, 0.01).applyMatrix4(M)
        n.set(0, 0, 1).applyMatrix3(NM).normalize()
        P.put(i0 + i++, { p, n, col: b ? border : tk, fam: FAM.FACE, g: F(ch), w: cw * 1.3, h: chh * 1.1, bone: K.B[bone], slot })
      }),
    )
    for (; i < cap; i++) P.hide(i0 + i)
    P.dirty()
  })
}

export function prompt(K, { at = [0.44, 1.5, 0.1], col = '#e9b54a', cream = '#fff1d2', rootCol = '#ff4f7b', root = () => false } = {}) {
  const [x, y, z] = V3(at)
  const cards = (c, g) => [
    { p: [x - 0.06, y, z], col: c, fam: FAM.BADGE, g: F(g), w: 0.08, h: 0.12 },
    { p: [x + 0.03, y - 0.045, z], col: cream, fam: FAM.BADGE, g: F('_'), w: 0.08, h: 0.12 },
  ]
  K.prop(null, 0, cards(col, '$'), { when: (o) => !!o.cursor && !root(o) })
  K.prop(null, 0, cards(rootCol, '#'), { when: (o) => !!o.cursor && root(o) })
}

export function lens(K, { bone = 'handR', at = [0, -0.16, 0.06], r = 0.075, poses = ['think', 'crouch', 'lookup'], col, handle } = {}) {
  K.prop(null, bone, lensCards({ at, r, col, handle }), {
    when: (o) => {
      if (o.slip > 0.5 || o.ticket) return false
      if (o.lens != null) return o.lens > 0.5
      const p = poseOf(o)
      return poses.some((k) => (p[k] || 0) > 0.5)
    },
  })
}

export function tape(K, { bone, at = [0, 0, 0], n = 24, step = [0.03, 0, 0], col = '#fff1d2', size = 0.04, text = () => null, speed = 6, when = null }) {
  const [x, y, z] = V3(at)
  const list = []
  for (let i = 0; i < n; i++) list.push({ p: [x + step[0] * i, y + step[1] * i, z + step[2] * i], up: [i, 0, 0], col, fam: FAM.TAPE, g: 0, w: size, h: size * 1.5 })
  K.prop(null, bone, list, { when: (o) => (when ? when(o) : !!text(o)) })
  K.frame((o, t) => {
    const s = text(o)
    if (s) K.setTape(s, Math.floor(t * speed))
  })
}

// text round a band (hat bands, caps): up to n live cards on an ellipse of
// radius r (z squashed by az) at height y in the bone's space, centred in
// front; text(o) and col(o) per set()
export function bandText(K, { bone = 'hat', y = 0.068, r = 0.29, az = 0.9, n = 8, size = 0.1, maxW = 0.075, span = 0.3, text = () => '$', col = () => '#fff1d2' } = {}) {
  const L0 = K.reserveLive(n)
  const c = new THREE.Color()
  K.frame((o) => {
    const s = String(text(o) || '').slice(0, n)
    const bw = s.length > 1 ? Math.min(maxW, span / s.length) : maxW
    c.set(col(o))
    for (let i = 0; i < n; i++) {
      if (i < s.length && s[i] !== ' ') {
        const x = (i - (s.length - 1) / 2) * bw
        const a = x / r
        K.live.put(L0 + i, { p: [Math.sin(a) * r, y, Math.cos(a) * r * az + 0.012], n: [Math.sin(a), 0, Math.cos(a)], up: [0, 1, 0], col: c, fam: FAM.BADGE, g: F(s[i]), w: bw * 1.15, h: s.length > 1 ? size * 0.75 : size, bone: K.B[bone], mode: 2 })
      } else K.live.hide(L0 + i)
    }
  })
}
