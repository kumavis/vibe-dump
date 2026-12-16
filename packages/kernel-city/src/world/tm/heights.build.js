// Text Mode film city, the Heights: the building kit.
//
//   const B = heightsKit(K, S, field)
//   B.fr(x, y, z, ry)        a local frame like the default city's frame():
//                            .box(lx, ly, lz, w, h, d, faces) centred in x/z,
//                            based at ly, faces as Geo.box (Sheet screens);
//                            .skin(lx, ly, lz, w, h, d, role | {face: role}, o)
//                            the same box drawn in the cell skin (roles are
//                            [bg, fg, glyph]: world-scaled ANSI fills, framed
//                            in box-drawing lines when a face is >= 3x3 cells);
//                            .world(lx, ly, lz) -> Vector3
//   B.win(o)                 a process: an extruded TUI window (title bar with
//                            name and PID, ANSI window rows, door with its PID
//                            plate, raised frame, ▒ roof, TUI drop shadow)
//   B.shadow(pts)            the TUI drop shadow of a footprint (world corners)
//   B.lamp(x, z, h)          a lamp post, its lantern and its ░▒▓ pool
//   B.skinMesh()             the skin boxes as one mesh (cell skin material)
//
// Everything is merged: the Sheet (5 draw calls), the skin mesh (1), the
// field (1). Determinism: hh()/hash() of indices only.
import * as THREE from 'three'
import { skinGeometry, paint, hh } from './kit.js'

const _v = new THREE.Vector3()

export function heightsKit(K, S, field) {
  const H = K.Y.heights
  // ------------------------------------------------------------ skin boxes
  const pos = []
  const roles = []
  const quad = (m, a, b, c, d, role) => {
    const P = [a, b, c, d].map((p) => _v.set(p[0], p[1], p[2]).applyMatrix4(m).toArray())
    for (const i of [0, 1, 2, 0, 2, 3]) pos.push(...P[i])
    roles.push(role, role)
  }
  function skinBox(m, x0, y0, z0, x1, y1, z1, f) {
    const g = (k) => (Array.isArray(f) ? f : k in f ? f[k] : f.all)
    const R = (k) => g(k)
    if (R('front')) quad(m, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], R('front'))
    if (R('back')) quad(m, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], R('back'))
    if (R('right')) quad(m, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], R('right'))
    if (R('left')) quad(m, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], R('left'))
    if (R('top')) quad(m, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], R('top'))
    if (!Array.isArray(f) && f.bottom) quad(m, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], f.bottom)
  }
  function skinMesh() {
    if (!pos.length) return null
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    let k = 0
    const out = skinGeometry(g, { role: () => roles[k++] })
    const m = new THREE.Mesh(out, K.skinMat)
    m.name = 'tm:heights:skin'
    m.matrixAutoUpdate = false
    return m
  }

  // ------------------------------------------------------------ frames
  function fr(x, y, z, ry = 0) {
    const m = new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z)
    return {
      x,
      y,
      z,
      ry,
      m,
      box(lx, ly, lz, w, h, d, f, lry = 0) {
        if (lry) {
          const mm = new THREE.Matrix4().makeRotationY(lry).setPosition(lx, ly, lz).premultiply(m)
          S.G.m.copy(mm)
          S.G.nm.getNormalMatrix(mm)
          S.G.box(-w / 2, 0, -d / 2, w / 2, h, d / 2, f)
        } else {
          S.G.at(x, y, z, ry)
          S.G.box(lx - w / 2, ly, lz - d / 2, lx + w / 2, ly + h, lz + d / 2, f)
        }
        S.G.reset()
        return this
      },
      // a box on another geometry set (blink / accent / cut-out)
      boxOn(set, lx, ly, lz, w, h, d, f) {
        set.at(x, y, z, ry)
        set.box(lx - w / 2, ly, lz - d / 2, lx + w / 2, ly + h, lz + d / 2, f)
        set.reset()
        return this
      },
      quad(set, a, b, c, d, s, shade = null) {
        set.at(x, y, z, ry)
        set.quad(a, b, c, d, s, shade)
        set.reset()
        return this
      },
      skin(lx, ly, lz, w, h, d, f, lry = 0) {
        const mm = lry ? new THREE.Matrix4().makeRotationY(lry).setPosition(lx, ly, lz).premultiply(m) : m
        if (lry) skinBox(mm, -w / 2, 0, -d / 2, w / 2, h, d / 2, f)
        else skinBox(mm, lx - w / 2, ly, lz - d / 2, lx + w / 2, ly + h, lz + d / 2, f)
        return this
      },
      world(lx, ly, lz) {
        return new THREE.Vector3(lx, ly, lz).applyMatrix4(m)
      },
      // world corners of a local footprint rectangle
      foot(lx, lz, w, d) {
        return [
          [lx - w / 2, lz - d / 2],
          [lx + w / 2, lz - d / 2],
          [lx + w / 2, lz + d / 2],
          [lx - w / 2, lz + d / 2],
        ].map(([a, b]) => {
          const p = new THREE.Vector3(a, 0, b).applyMatrix4(m)
          return [p.x, p.z]
        })
      },
    }
  }

  // ------------------------------------------------------------ TUI drop shadows
  // a black ▒ strip east and south of the footprint, the take's way
  const shadows = []
  function shadow(pts, o = 1.6) {
    const xs = pts.map((p) => p[0])
    const zs = pts.map((p) => p[1])
    shadows.push([Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs), o])
  }
  function paintShadows() {
    if (!field) return
    const sh = (c, r) => {
      const g = field.get(c, r)
      // keep painted words legible: shade their cells, don't overwrite them
      if (/[A-Za-z0-9]/.test(g.ch)) field.tint(c, r, null, 'k')
      else field.cell(c, r, '▒', 'k', 'K')
    }
    for (const [x0, z0, x1, z1, o] of shadows) {
      field.rect(x1, z0 + o, x1 + o, z1 + o, sh)
      field.rect(x0 + o, z1, x1 + o, z1 + o, sh)
    }
  }

  // ------------------------------------------------------------ screens, cached by look
  const cache = new Map()
  const once = (key, make) => {
    if (!cache.has(key)) cache.set(key, make())
    return cache.get(key)
  }
  const sideS = (bg, ch, w, h, cw = 0.5, chh = 1.0, text = null, tfg = 'W', wins = false) =>
    once(`side|${bg}|${ch}|${Math.round(w)}|${Math.round(h)}|${text}|${wins}`, () =>
      S.scr(w, h, cw, chh, (s) => {
        s.fill(ch, bg, 'k')
        if (wins)
          for (let r = 2; r < s.rows - 1; r += 3)
            for (let c = 1; c < s.cols - 1; c += 3) s.put(c, r, '▄▄', hh(r * 7 + c) < 0.2 ? 'Y' : 'k', bg === 'k' ? 'K' : bg)
        if (text) s.center(1, text.slice(0, s.cols), tfg, bg)
      }),
    )
  const roofS = (fg, w, d, frame = 'W') =>
    once(`roof|${fg}|${Math.round(w)}|${Math.round(d)}|${frame}`, () =>
      S.scr(w, d, 1.2, 2.4, (s) => {
        s.fill('▒', fg, 'k')
        s.frame(0, 0, s.cols, s.rows, 'single', frame, 'k')
      }),
    )

  // ------------------------------------------------------------ a process window-house
  // o: { x, z, ry, w, d, h, y, title, pid, bg, fg, frame, lit, seed, doorX (local, -w/2..w/2) | false,
  //      cell: [cw, ch], single, body(s), sideText, roof, shadow, chimney: [lx, top, lz] }
  function win(o) {
    const F = fr(o.x, o.y ?? H, o.z, o.ry || 0)
    const { w, d, h } = o
    const cell = o.cell || [0.25, 0.5]
    const bg = o.bg ?? 'w'
    const fg = o.fg ?? 'k'
    const frame = o.frame ?? 'W'
    const face = S.scr(w, h, cell[0], cell[1], (s) => {
      if (o.face) return o.face(s)
      s.fill(' ', fg, bg)
      s.frame(0, 0, s.cols, s.rows, o.single ? 'single' : 'double', frame, bg)
      const t = o.pid != null ? ` ${o.title} ─ ${o.pid} ` : ` ${o.title} `
      if (o.title) s.center(0, t.length > s.cols - 4 ? ` ${o.pid ?? o.title} ` : t, 'k', frame === 'W' ? 'w' : frame)
      s.put(1, 0, '■', frame === 'W' ? 'W' : 'k', frame === 'W' ? bg : frame)
      // windows: 3 cells by 2, a lit row of █ over a ▀ sill, or dark ▓ (the take's ANSI rows)
      const doorOn = o.doorX !== false
      const doorC = doorOn ? Math.round(((o.doorX ?? 0) + w / 2) / (w / s.cols)) - 1 : -99
      const ww = 3
      const gap = Math.max(1, Math.round(0.5 / (w / s.cols)))
      const n = Math.max(1, Math.floor((s.cols - 2 + gap) / (ww + gap)))
      const c0 = 1 + Math.floor((s.cols - 2 - (n * ww + (n - 1) * gap)) / 2)
      const vgap = Math.max(1, Math.round(1.0 / (h / s.rows)))
      const bottom = s.rows - (doorOn ? 7 : 2)
      let fi = 0
      for (let r = 2; r + 1 <= bottom; r += 2 + vgap, fi++)
        for (let i = 0; i < n; i++) {
          const c = c0 + i * (ww + gap)
          const on = hh((o.seed ?? 0) * 31 + i * 7 + fi * 13) < (o.lit ?? 0.5)
          s.put(c, r, on ? '███' : '▓▓▓', on ? 'Y' : 'K', on ? 'y' : 'k')
          s.put(c, r + 1, '▀▀▀', on ? 'Y' : 'K', 'k')
        }
      if (o.body) o.body(s)
      if (doorOn) {
        const r0 = s.rows - 6
        const dc = Math.max(2, Math.min(s.cols - 5, doorC))
        // ground floor: the door (3 x 5) with its PID plate, a window either side
        for (let i = 0; i < n; i++) {
          const c = c0 + i * (ww + gap)
          if (c + ww > dc - 1 && c < dc + 4) continue
          const on = hh((o.seed ?? 0) * 17 + i * 5) < (o.lit ?? 0.5) * 0.8
          s.put(c, r0 + 1, on ? '███' : '▓▓▓', on ? 'Y' : 'K', on ? 'y' : 'k')
          s.put(c, r0 + 2, '▀▀▀', on ? 'Y' : 'K', 'k')
        }
        for (let r = r0 + 1; r < s.rows - 1; r++) s.put(dc, r, '█▓█', 'k', 'K')
        s.cell(dc + 2, r0 + 3, '▪', 'Y', 'k')
        const plate = o.plate ?? (o.pid != null ? String(o.pid) : null)
        if (plate) s.center(r0, ` ${plate} `, o.pf || 'Y', o.pb || 'k', dc - 4, 11)
      }
    })
    const side = sideS(bg === 'k' ? 'K' : bg, o.side || '▓', d, h, 0.5, 1.0, o.sideText ?? null, o.tfg || 'W', o.sideWins ?? true)
    const top = roofS(o.roof ?? frame, w, d, frame === 'W' ? 'W' : frame)
    F.box(0, 0, 0, w, h, d, { front: face, left: side, right: side, back: o.back ?? side, top, bottom: null })
    // a raised frame around the window face
    const t = 0.16
    const fS = S.S(frame)
    F.box(-w / 2 - t / 2, 0, d / 2 + 0.04, t, h + t, 0.28, { all: fS, bottom: null })
    F.box(w / 2 + t / 2, 0, d / 2 + 0.04, t, h + t, 0.28, { all: fS, bottom: null })
    F.box(0, h, d / 2 + 0.04, w, t, 0.28, { all: fS, bottom: null })
    if (o.chimney) {
      const [lx, top2, lz] = o.chimney
      const ch = sideS('K', '▓', 0.8, 2, 0.4, 0.8)
      F.box(lx, h, lz, 0.8, top2 - h, 0.8, { all: ch, top: S.S('k'), bottom: null })
    }
    if (o.shadow !== false) shadow(F.foot(0, 0, w, d))
    return { F, face, w, h, d, cw: w / face.cols, ch: h / face.rows }
  }

  // ------------------------------------------------------------ lamps
  const lamps = []
  function lamp(x, z, h = 4.2) {
    lamps.push([x, z])
    const K0 = S.S('K')
    S.G.box(x - 0.08, H, z - 0.08, x + 0.08, H + h, z + 0.08, { all: K0, bottom: null })
    S.G.box(x - 0.25, H, z - 0.25, x + 0.25, H + 0.3, z + 0.25, { all: K0, bottom: null })
    const L = S.S('Y')
    S.G.box(x - 0.25, H + h, z - 0.25, x + 0.25, H + h + 0.55, z + 0.25, { all: L, shade: { front: 1, left: 1, right: 1, back: 1, bottom: 1, top: 1 } })
    S.G.box(x - 0.33, H + h + 0.55, z - 0.33, x + 0.33, H + h + 0.67, z + 0.33, { all: K0 })
  }
  function paintPools() {
    if (!field) return
    for (const [x, z] of lamps) {
      const r = 3.6
      field.rect(x - r, z - r, x + r, z + r, (c, w) => {
        const dd = Math.hypot(field.cx(c) - x, (field.cz(w) - z) * 0.9) / r
        if (dd > 1) return
        const g = field.get(c, w)
        if (g.ch !== '░' && g.ch !== ' ' && g.ch !== '·' && g.ch !== '▒') return
        // a glow, not a checkerboard: the pool brightens the desktop in its own
        // blue (dark grey on the black roads), densest under the lantern
        const dark = g.bg === 'k' || g.bg === 'K'
        const chh = dd < 0.4 ? '▓' : dd < 0.75 ? '▒' : '░'
        field.cell(c, w, chh, dark ? 'K' : 'B', g.bg)
      })
    }
  }

  return { fr, win, shadow, paintShadows, lamp, paintPools, skinMesh, sideS, roofS, once }
}
