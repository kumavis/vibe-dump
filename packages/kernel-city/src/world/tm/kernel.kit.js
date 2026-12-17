// Text Mode film city, THE KERNEL: the district's own little kit.
//
//   const k = kernelKit(K, S)       S: a Sheet (K.sheet(...))
//   k.drop(x0, y0, z0, x1, y1, z1)  world box: the cell skin loses every
//                                   triangle whose centre is inside (we built it)
//   k.dropIf(pred)                  ... or every triangle whose centre passes pred(c)
//   k.dropFn(c)                     the predicate for K.skin('kernel', { drop })
//   k.F(x, y, z, ry)                a local frame on the sheet's geometry sets
//                                   (front = local +z, like city/bldg.js frame)
//   k.block(F, o)                   an extruded TUI window (the take's block()):
//                                   face screen, ▓ sides, framed roof, raised frame
//   k.shadow(x0, z0, x1, z1, y)     the TUI drop shadow: ▒ strips east and south
//   k.floor(x0, z0, x1, z1, y, cw, ch, paint)
//                                   a flat cell screen over a world rectangle, with
//                                   s.wx / s.wz / s.rect / s.textAt (world -> cell)
//   k.sheet                         the district's Sheet (solid cells: k.sheet.S('K'))
//   k.board(F, lines, lx, ly, lz, w, h, opts)
//                                   a framed sign on a post-less backing
//
// Everything is static geometry on the sheet (merged into a handful of meshes
// at the end of buildTmCity). Nothing reads a clock.
import { paint } from './kit.js'

export function kernelKit(K, S) {
  const boxes = []
  const drop = (x0, y0, z0, x1, y1, z1) => boxes.push([Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1), Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)])
  const preds = []
  const dropIf = (fn) => preds.push(fn)
  const dropFn = (c) => {
    for (const fn of preds) if (fn(c)) return true
    for (const b of boxes) if (c.x > b[0] && c.x < b[3] && c.y > b[1] && c.y < b[4] && c.z > b[2] && c.z < b[5]) return true
    return false
  }
  // a frame: a Geo set placed at (x, y, z) turned ry; returns helpers in local coords
  const F = (x, y, z, ry = 0, set = 'G') => {
    const c = Math.cos(ry)
    const s = Math.sin(ry)
    const g = () => S[set].at(x, y, z, ry)
    return {
      x,
      y,
      z,
      ry,
      world: (lx, ly, lz) => [x + lx * c + lz * s, y + ly, z - lx * s + lz * c],
      // a centred box: (lx, lz) centre, ly base, w x h x d
      box(lx, ly, lz, w, h, d, f, which = set) {
        S[which].at(x, y, z, ry).box(lx - w / 2, ly, lz - d / 2, lx + w / 2, ly + h, lz + d / 2, f)
        S[which].reset()
        return this
      },
      // raw corner box
      rbox(x0, y0, z0, x1, y1, z1, f, which = set) {
        S[which].at(x, y, z, ry).box(x0, y0, z0, x1, y1, z1, f)
        S[which].reset()
        return this
      },
      quad(a, b, cc, d, scr, shade = null, uvr = null, which = set) {
        S[which].at(x, y, z, ry).quad(a, b, cc, d, scr, shade, uvr)
        S[which].reset()
        return this
      },
      // a front-facing screen plane at local z, centred (lx, ly) (ly = centre)
      plate(scr, lx, ly, lz, w, h, which = set, back = false) {
        const g = S[which].at(x, y, z, ry)
        g.quad([lx - w / 2, ly - h / 2, lz], [lx + w / 2, ly - h / 2, lz], [lx + w / 2, ly + h / 2, lz], [lx - w / 2, ly + h / 2, lz], scr, 1)
        if (back) g.quad([lx + w / 2, ly - h / 2, lz - 0.01], [lx - w / 2, ly - h / 2, lz - 0.01], [lx - w / 2, ly + h / 2, lz - 0.01], [lx + w / 2, ly + h / 2, lz - 0.01], back === true ? scr : back, 0.9)
        S[which].reset()
        return this
      },
      voxText(str, lx, ly, lz, px, depth, scr, o) {
        S.G.at(x, y, z, ry).voxText(str, lx, ly, lz, px, depth, scr, o)
        S.G.reset()
        return this
      },
      g,
    }
  }

  // an extruded TUI window. o: { w, d, h, lx = 0, lz = 0, ly = 0, cell: [cw, ch],
  //   face(s), bg, fg, side ('▓'), sideText, roof, roofCh, frame (raised frame ink),
  //   back (paint for the back face, else side) }
  const block = (Fr, o) => {
    const { w, d, h } = o
    const lx = o.lx ?? 0
    const lz = o.lz ?? 0
    const ly = o.ly ?? 0
    const [cw, ch] = o.cell || [0.4, 0.8]
    const face = S.scr(w, h, cw, ch, o.face)
    const sideS = S.scr(d, h, cw * 1.5, ch * 1.5, (s) => {
      s.fill(o.side || '▓', o.bg, o.sideBg || 'k')
      if (o.sideText) s.center(Math.min(1, s.rows - 1), ` ${o.sideText} `, o.tfg || 'W', o.bg)
    })
    const back = o.backFace ? S.scr(w, h, cw, ch, o.backFace) : sideS
    const roofS = S.scr(w, d, 0.6, 1.2, (s) => {
      s.fill(o.roofCh || '▒', o.roof || o.bg, 'k')
      s.frame(0, 0, s.cols, s.rows, 'single', o.frame || 'W', 'k')
    })
    Fr.rbox(lx - w / 2, ly, lz - d / 2, lx + w / 2, ly + h, lz + d / 2, { front: face, back, left: sideS, right: sideS, top: roofS, bottom: null })
    if (o.frame) {
      const f = S.S(o.frame)
      const t = 0.16
      const zf = lz + d / 2
      Fr.rbox(lx - w / 2 - t, ly, zf - 0.1, lx - w / 2, ly + h + t, zf + 0.18, { all: f, bottom: null })
      Fr.rbox(lx + w / 2, ly, zf - 0.1, lx + w / 2 + t, ly + h + t, zf + 0.18, { all: f, bottom: null })
      Fr.rbox(lx - w / 2, ly + h, zf - 0.1, lx + w / 2, ly + h + t, zf + 0.18, { all: f, bottom: null })
    }
    return { face, w, h, d, lx, ly, lz, cw: w / face.cols, ch: h / face.rows }
  }

  // TUI drop shadow on a floor at y: a strip east (x+) and south (z+) of the footprint
  let shadowS = null
  const shadow = (x0, z0, x1, z1, y, o = 1.6) => {
    if (!shadowS) shadowS = S.scr(2.4, 2.4, 0.6, 1.2, (s) => s.fill('▒', 'K', 'k'))
    const g = S.G
    const yy = y + 0.03
    // (uv repeat would need a repeat-wrapped atlas: tile instead)
    const tile = (a0, b0, a1, b1) => {
      for (let a = a0; a < a1 - 1e-3; a += 2.4)
        for (let b = b0; b < b1 - 1e-3; b += 2.4) {
          const ea = Math.min(a1, a + 2.4)
          const eb = Math.min(b1, b + 2.4)
          g.quad([a, yy, eb], [ea, yy, eb], [ea, yy, b], [a, yy, b], shadowS, 1, [0, 0, (ea - a) / 2.4, (eb - b) / 2.4])
        }
    }
    tile(x1, z0 + o, x1 + o, z1 + o)
    tile(x0 + o, z1, x1, z1 + o)
  }

  // a flat screen over a world rectangle (y up), cells cw (x) by ch (z) metres
  const floor = (x0, z0, x1, z1, y, cw, ch, paintFn, set = 'G') => {
    const cols = Math.max(1, Math.round((x1 - x0) / cw))
    const rows = Math.max(1, Math.round((z1 - z0) / ch))
    const s = S.A.alloc(cols, rows)
    s.wx = (x) => Math.floor(((x - x0) / (x1 - x0)) * cols)
    s.wz = (z) => Math.floor(((z - z0) / (z1 - z0)) * rows)
    s.rect = (ax, az, bx, bz, fn) => {
      for (let r = Math.max(0, s.wz(az)); r <= Math.min(rows - 1, s.wz(bz - 1e-3)); r++)
        for (let c = Math.max(0, s.wx(ax)); c <= Math.min(cols - 1, s.wx(bx - 1e-3)); c++) fn(c, r)
    }
    s.cx = (c) => x0 + ((c + 0.5) / cols) * (x1 - x0)
    s.cz = (r) => z0 + ((r + 0.5) / rows) * (z1 - z0)
    s.textAt = (x, z, str, fg, bg) => s.put(s.wx(x), s.wz(z), str, fg, bg)
    paintFn && paintFn(s)
    S[set].reset().quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], s, 1)
    return s
  }

  // a framed board (sign): a box with the screen on its front (and back if both)
  const board = (Fr, lines, lx, ly, lz, w, h, o = {}) => {
    const cw = o.cw ?? Math.min(0.3, h / Math.max(3, lines.length + 2) * 0.5)
    const s = S.scr(w, h, cw, cw * 2, (sc) => paint.board(sc, lines, o))
    const d = o.d ?? 0.12
    Fr.rbox(lx - w / 2, ly - h / 2, lz - d, lx + w / 2, ly + h / 2, lz, { front: s, back: o.both ? s : S.S(o.bg || 'c'), all: S.S(o.frame || 'k') })
    return s
  }

  return { drop, dropIf, dropFn, F, block, shadow, floor, board, paint, sheet: S }
}
